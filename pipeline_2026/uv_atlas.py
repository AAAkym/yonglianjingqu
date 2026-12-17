"""Deterministic metric UV charts and masked atlas filtering, independent of bpy."""
import math
import numpy as np


def aligned_chart(faces):
    """Compare principal axes, longest edge and unrotated envelopes in a local basis."""
    points = [p for _, poly in faces for p in poly]
    x0, y0 = points[0]
    sx = sy = xx = xy = yy = 0.
    longest = (-1., 1., 0.)
    for _, poly in faces:
        a, b = poly[-1]
        for x, y in poly:
            dx, dy = x - a, y - b
            ll = dx*dx + dy*dy
            if ll > longest[0]:
                longest = (ll, dx, dy)
            a, b = x, y
            u, v = x - x0, y - y0
            sx += u
            sy += v
            xx += u*u
            xy += u*v
            yy += v*v
    n = len(points)
    pca = .5*math.atan2(2*(xy-sx*sy/n), xx-yy-(sx*sx-sy*sy)/n)
    edge = math.atan2(longest[2], longest[1])
    best = None
    for angle in (0, pca, edge):
        c, s = math.cos(angle), math.sin(angle)
        u = [x*c+y*s for x,y in points]
        v = [y*c-x*s for x,y in points]
        x1, y1 = min(u), min(v)
        x2, y2 = max(u), max(v)
        w, h = max(1e-5, x2-x1), max(1e-5, y2-y1)
        if angle == 0:
            original = w*h
        if best is None or w*h < best[0]-1e-10:
            # A 90 degree turn also preserves the handedness.
            best = (w*h, c,s,x1,y1,w,h) if w >= h else (w*h, s,-c,y1,-x2,h,w)
    area, c,s,x1,y1,w,h = best
    return ([(i, [(x*c+y*s-x1, y*c-x*s-y1) for x,y in poly]) for i,poly in faces],
            w, h, original, area)


def shelf_pack(islands, res, padding):
    """Pack in integer pixels. Empty margins are in texels, independent of surface area."""
    if not islands:
        raise ValueError("Empty atlas")
    islands.sort(key=lambda item: (-item[3], -item[2]))
    dims = np.array([i[2:] for i in islands], dtype=np.float64)
    def place(density, write=False):
        spans = np.ceil(dims*density).astype(np.int32).clip(min=1)
        x = y = row = 0
        offset = []
        for w,h in spans.tolist():
            full_w = w + padding*2
            full_h = h + padding*2
            if full_w > res:
                return None
            if x + full_w > res:
                x, y, row = 0, y + row, 0
            if y + full_h > res:
                return None
            if write:
                offset.append((x+padding, y+padding, w, h))
            row = max(row, full_h)
            x += full_w
        return offset if write else y+row

    low, high = 0., min(res/np.max(dims), res/np.sqrt(np.prod(dims, axis=1).sum()))
    if place(0) is None:
        raise ValueError(f"{res} atlas too small for {len(islands)} charts + {padding}px padding")
    for _ in range(16):
        test = (low+high)/2
        if place(test) is None:
            high = test
        else:
            low = test
    result = place(low, True)
    if not result or len(result) != len(islands) or low < .01:
        raise RuntimeError("Atlas overflow")
    return result, float(low)


def nearest_valid(valid):
    """Euclidean nearest-source index map, using row distances and parabola envelopes.

    Empty texels are distinguished by the bake coverage channel. A value of zero
    in a crevice is a real lighting observation and must never be discarded.
    """
    if not valid.any():
        raise ValueError("No covered texels in bake")
    h,w = valid.shape
    x = np.arange(w, dtype=np.int32)
    left = np.maximum.accumulate(np.where(valid, x, -2*w-h), axis=1)
    right = np.minimum.accumulate(np.where(valid, x, 3*w+h)[:,::-1], axis=1)[:,::-1]
    nearest = np.where(x-left <= right-x, left, right)
    del left, right
    cost = np.minimum((x-nearest)**2, w*w+h*h+1)
    # Lowest envelope of f_q(y) = (y-q)^2 + row_distance(q)^2, one column per lane.
    sites = np.zeros((h,w), np.int32)
    starts = np.zeros((h,w), np.int32)
    k = np.zeros(w, np.int32)
    starts[0] = -2**30
    for q in range(1, h):
        cols = x
        while cols.size:
            p = sites[k[cols],cols]
            first = (cost[q,cols]+q*q-cost[p,cols]-p*p)//(2*(q-p))+1
            remove = first <= starts[k[cols],cols]
            keep = cols[~remove]
            k[keep] += 1
            sites[k[keep],keep] = q
            starts[k[keep],keep] = first[~remove]
            cols = cols[remove]
            k[cols] -= 1
    del cost
    while (outside := starts[k,x] >= h).any():
        k -= outside
    indices = np.empty((h,w), np.int32)
    for y in range(h-1,-1,-1):
        k -= starts[k,x] > y
        row = sites[k,x]
        indices[y] = row*w+nearest[row,x]
    return indices


def smooth_padded(rgb, nearest, sigma):
    """Extend before FFT, reflect at atlas boundaries to avoid wraparound."""
    h, w, channels = rgb.shape
    pad = max(4, math.ceil(4*sigma))
    fy = np.fft.fftfreq(h+2*pad)[:,None]
    fx = np.fft.rfftfreq(w+2*pad)[None,:]
    kernel = np.exp(-2*(math.pi*sigma)**2*(fx*fx+fy*fy)).astype(np.float32)
    out = np.empty_like(rgb)
    for ch in range(channels):
        extended = rgb[:,:,ch].ravel()[nearest]
        padded = np.pad(extended, pad, mode='reflect')
        transformed = np.fft.rfft2(padded)
        transformed *= kernel
        out[:,:,ch] = np.fft.irfft2(transformed, s=padded.shape)[pad:pad+h,pad:pad+w]
    return np.clip(out, 0, 1)
