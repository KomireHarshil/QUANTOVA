
import numpy as np
from gates import H, apply_single_qubit_gate

state = np.array([1, 0], dtype=complex)

new_state = apply_single_qubit_gate(
    state, H, 1, 0
)

probabilities = np.abs(new_state) ** 2

print("\n===== QUANTOVA EXPERIMENT =====")
print("Experiment: Hadamard Gate")
print("Quantum State:", new_state)
print("Probability of |0>:", probabilities[0])
print("Probability of |1>:", probabilities[1])
print("===============================")
