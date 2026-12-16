"""Inspect cross-pass overlap on the supplied Yonglian frame samples. CSV to stdout only."""
from pathlib import Path
from itertools import combinations
from functools import lru_cache
import csv
import sys
import cv2 as cv
import numpy as np

FRAMES = Path(__file__).resolve().parents[1] / 'flight' / 'frames'
# Curated by the foreground seen in the contact sheets, not georeferenced.
GROUPS = {
    'houses': ([85, 90, 95, 100], [185, 190, 195, 200]),
    'wheel': ([40], [135, 145, 150, 155], [215, 225, 230], [305, 310]),
    'waterpark': ([25, 30], [165, 170], [290, 295]),
    'road_bridge': ([235, 240], [315, 320]),
}
# Hand marked, inclusive image-pixel rectangles. A matching point inside may
# still belong to trees or buildings showing through the wheel.
RECT = {95: (0, 230, 460, 425), 195: (0, 205, 480, 395),
        145: (650, 60, 845, 270), 225: (430, 130, 590, 320),
        305: (315, 15, 490, 195)}
cv.setNumThreads(1)
sift = cv.SIFT_create(nfeatures=2500)
matcher = cv.BFMatcher(cv.NORM_L2)

@lru_cache(None)
def features(t):
    img = cv.imdecode(np.fromfile(FRAMES / f'{t:03d}.jpg', dtype=np.uint8), cv.IMREAD_GRAYSCALE)
    assert img.shape == (544, 960), 'Expected native frame resolution'
    keypoints, desc = sift.detectAndCompute(img, None)
    return np.float32([k.pt for k in keypoints]), desc

def one_way(a, b):
    return {m.queryIdx: m.trainIdx for m, n in matcher.knnMatch(a, b, k=2)
            if m.distance < 0.75 * n.distance}

def inside(t, i):
    x0, y0, x1, y1 = RECT[t]
    x, y = features(t)[0][i]
    return x0 <= x <= x1 and y0 <= y <= y1

def measure(s, t):
    p, a = features(s)
    q, b = features(t)
    forward = one_way(a, b)
    reverse = one_way(b, a)
    ij = [(i, j) for i, j in forward.items() if reverse.get(j) == i]
    if len(ij) < 15:
        return (len(ij),) + ('',)*6, {}
    ii, jj = zip(*ij)
    x, y = p[list(ii)], q[list(jj)]
    _, m = cv.findFundamentalMat(x, y, cv.USAC_MAGSAC, 1.5, 0.999, 10000)
    _, h = cv.findHomography(x, y, cv.USAC_MAGSAC, 3.0, maxIters=10000, confidence=0.999)
    if m is None:
        return (len(ij),) + ('',)*6, {}
    valid = m.ravel().astype(bool)
    good = x[valid]
    bins = np.histogram2d(good[:,0], good[:,1], bins=[4,3], range=[[0,960],[0,544]])[0]
    stats = (len(ij), int(m.sum()), int(h.sum()) if h is not None else '',
             int((bins >= 3).sum()), *map(int, bins.sum(axis=0)))
    return stats, dict(pair for pair, passed in zip(ij, valid) if passed)

def main():
    writer = csv.writer(sys.stdout, lineterminator='\n')
    writer.writerow(['group', 't1_s', 't2_s', 'mutual', 'F_inliers', 'H_inliers',
                     'occupied_4x3', 'top', 'middle', 'bottom', 'both_in_roi'])
    for name, passes in GROUPS.items():
        matches = {}
        for u, v in combinations(passes, 2):
            for s in u:
                for t in v:
                    stats, matches[s,t] = measure(s, t)
                    local = ''
                    if s in RECT and t in RECT:
                        local = sum(int(inside(s,i) and inside(t,j)) for i,j in matches[s,t].items())
                    writer.writerow([name, s, t, *stats, local])
        # Count consistent descriptor-index loops for one observation in each of three passes.
        for a, b, c in combinations(passes, 3):
            for s in a:
                for t in b:
                    for r in c:
                        loops = [(i,j,matches[t,r][j]) for i,j in matches[s,t].items()
                                 if j in matches[t,r] and matches[s,r].get(i) == matches[t,r][j]]
                        if loops and all(u in RECT for u in [s,t,r]):
                            local = sum(int(inside(s,i) and inside(t,j) and inside(r,k)) for i,j,k in loops)
                            print('cycle', name, s, t, r, len(loops), 'inside', local, file=sys.stderr)

if __name__ == '__main__':
    main()
