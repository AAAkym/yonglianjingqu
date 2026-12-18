"""Local, CPU-only BGE encoder. JSON lines over stdin/out, no network or user files."""
import hashlib
import json
import os
from pathlib import Path
import sys
import unicodedata
import numpy as np
import onnxruntime as ort

MODEL = Path(__file__).resolve().parent.parent / "models" / "bge-small-zh-v1.5"
onnx = MODEL / "model_quantized.onnx"
vocab = MODEL / "vocab.txt"
if hashlib.sha256(onnx.read_bytes()).hexdigest() != "15b717c382bcb518ba457b93ea6850ede7f4f1cd8937454aa06972366cd19bcc":
    raise ValueError("BGE model checksum mismatch")
if hashlib.sha256(vocab.read_bytes()).hexdigest() != "45bbac6b341c319adc98a532532882e91a9cefc0329aa57bac9ae761c27b291c":
    raise ValueError("BGE vocabulary checksum mismatch")
words = {w: i for i, w in enumerate(vocab.read_text(encoding="utf-8").splitlines())}
settings = ort.SessionOptions()
settings.intra_op_num_threads = 2
settings.inter_op_num_threads = 1
settings.enable_cpu_mem_arena = False
session = ort.InferenceSession(str(onnx), sess_options=settings, providers=["CPUExecutionProvider"])

def tokenize(sentence):
    tokens, part = [], ""
    for ch in unicodedata.normalize("NFD", sentence.lower()) + " ":
        if unicodedata.category(ch) == "Mn":
            continue
        if ch.isascii() and ch.isalnum():
            part += ch
            continue
        if part:
            pieces = []
            while part:
                prefix = "##" if pieces else ""
                end = len(part)
                while end and prefix + part[:end] not in words:
                    end -= 1
                if not end:
                    pieces = [words["[UNK]"]]
                    break
                pieces.append(words[prefix + part[:end]])
                part = part[end:]
            tokens.extend(pieces)
            part = ""
        if not ch.isspace() and unicodedata.category(ch)[0] != "C":
            tokens.append(words.get(ch, words["[UNK]"]))
    return [words["[CLS]"], *tokens[:254], words["[SEP]"]]

def encode(strings):
    rows = [tokenize(s) for s in strings]
    ids = np.zeros((len(rows), max(map(len, rows))), dtype=np.int64)
    for i, row in enumerate(rows):
        ids[i, :len(row)] = row
    inputs = {"input_ids": ids, "attention_mask": (ids != 0).astype(np.int64),
              "token_type_ids": np.zeros_like(ids)}
    out = session.run(["last_hidden_state"], inputs)[0][:, 0, :]
    return out / np.maximum(np.linalg.norm(out, axis=1, keepdims=True), 1e-9)

def document_matrix(docs, version):
    cache = MODEL / "places.npz"
    try:
        with np.load(cache, allow_pickle=False) as data:
            if data["version"].item() == version and data["vectors"].shape == (len(docs), 512):
                return data["vectors"]
    except (ValueError, KeyError, OSError):
        pass
    vectors = np.vstack([encode(docs[i:i+6]) for i in range(0, len(docs), 6)])
    # Only the explicit build script can write to disk, never a visitor query.
    if "--build" in sys.argv:
        tmp = MODEL / ("build-" + str(os.getpid()) + ".npz")
        np.savez_compressed(tmp, vectors=vectors, version=np.array(version))
        os.replace(tmp, cache)
    return vectors

matrix = None
for line in sys.stdin:
    packet = json.loads(line)
    try:
        if "docs" in packet:
            matrix = document_matrix(packet["docs"], packet["version"])
            result = {"rows": len(matrix), "size": matrix.shape[1]}
        else:
            vector = encode([packet["query"]])[0]
            scores = matrix @ vector
            result = {"scores": [round(float(s), 5) for s in scores]}
        print(json.dumps({"id": packet["id"], **result}), flush=True)
    except (KeyError, ValueError, TypeError, RuntimeError):
        print(json.dumps({"id": packet.get("id"), "error": "encoding"}), flush=True)
