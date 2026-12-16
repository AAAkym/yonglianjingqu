"""Run with python -B tools/route_loop.py from the project directory.

Verify an unbroken walk through all 12 ground landings using the same Map.move
as the Blender controller. A* only generates inputs for this offline logic test.
This neither renders frames nor installs automatic navigation in the viewer.
"""
from functools import lru_cache
from hashlib import sha256
from heapq import heappop, heappush
import json
from math import dist, floor
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "blender"))
from navigation import Map

ORDER = (1, 0, 2, 7, 8, 9, 10, 11, 3, 6, 4, 5, 1)
TOLERANCE = 0.0001
DEST = ROOT / "evidence/validation/continuous-route.json"


def check(report):
    model = Map.from_folder(ROOT / "blender/data")
    if sorted(ORDER[:-1]) != list(range(len(model.spots))) or ORDER[0] != ORDER[-1]:
        raise ValueError("Loop does not include each landing exactly once and return to the start.")

    def cell(p):
        u, v = model.paper(*p[:2])
        return floor(u), floor(v)

    @lru_cache(maxsize=400_000)
    def center(c):
        x, y = model.world(c[0] + .5, c[1] + .5)
        z = model.floor(x, y)
        return None if z is None else (x, y, z)

    def move(p, target):
        return model.move(p, target[0] - p[0], target[1] - p[1])

    def find_path(start, end):
        src, dst = cell(start), cell(end)
        if center(src) is None or center(dst) is None:
            raise ValueError("Invalid start or end cell")
        queue = [(0, 0, src)]
        cost, parent, seen = {src: 0}, {}, set()
        while queue:
            _, d, c = heappop(queue)
            if c == dst:
                cells = [dst]
                while cells[-1] != src:
                    cells.append(parent[cells[-1]])
                return cells[::-1]
            if c in seen:
                continue
            seen.add(c)
            x, y = c
            for nxt in ((x+1,y), (x,y+1), (x-1,y), (x,y-1)):
                step = d + 1
                if nxt in seen or step >= cost.get(nxt, float("inf")):
                    continue
                # Two valid cell centers do not guarantee a clear connecting edge.
                q = center(nxt)
                if q is None or dist(move(center(c), q), q) >= TOLERANCE:
                    continue
                cost[nxt] = step
                parent[nxt] = c
                estimate = abs(nxt[0] - dst[0]) + abs(nxt[1] - dst[1])
                heappush(queue, (step + estimate, step, nxt))
        raise ValueError("No passable route between landing cells")

    origin = model.land(ORDER[0])[:3]
    pos = origin
    for a, b in zip(ORDER, ORDER[1:]):
        leg = {"from": model.spots[a][0], "to": model.spots[b][0]}
        report["legs"].append(leg)
        goal = model.land(b)[:3]
        cells = find_path(pos, goal)
        leg["grid_points"] = len(cells)
        maximum = 0.0
        # Keep the previous solver output, including across legs. Never snap to a goal.
        for index, target in enumerate([center(c) for c in cells] + [goal]):
            pos = move(pos, target)
            delta = dist(pos, target)
            maximum = max(maximum, delta)
            if not delta < TOLERANCE:
                raise ValueError(f"Leg {a}->{b}, step {index}, error {delta} model metres")
        leg["max_error_model_m"] = round(maximum, 9)
    report["grid_points"] = sum(leg["grid_points"] for leg in report["legs"])
    report["return_error_model_m"] = round(dist(pos, origin), 9)
    if not dist(pos, origin) < TOLERANCE:
        raise ValueError("Walk did not finish at its starting point")


def main():
    inputs = ("blender/data/model.json", "blender/data/land.bin", "blender/navigation.py")
    report = {
        "success": False,
        "scope": "仅检验模型行走逻辑。四邻格 A* 为测试生成路径，逐步回放 Map.move。未渲染录像，未启用自动导航，不能证明现场通行。",
        "tolerance_model_m": TOLERANCE,
        "legs": [],
    }
    try:
        report["sha256"] = {f: sha256((ROOT / f).read_bytes()).hexdigest() for f in inputs}
        check(report)
        report["success"] = True
    except Exception as exc:
        report["error"] = f"{type(exc).__name__}: {exc}"
        print(report["error"], file=sys.stderr)
    DEST.parent.mkdir(parents=True, exist_ok=True)
    DEST.write_bytes((json.dumps(report, indent=2, ensure_ascii=False) + "\n").encode("utf8"))
    print(f"continuous-route: {len(report['legs'])} legs, {report.get('grid_points', 0)} grid points, pass={report['success']}")
    return 0 if report["success"] else 1


if __name__ == "__main__":
    sys.exit(main())
