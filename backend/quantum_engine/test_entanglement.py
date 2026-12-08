
import numpy as np

from gates import H, apply_single_qubit_gate, apply_cnot

# Initialize two qubits in |00>
state = np.array([1, 0, 0, 0], dtype=complex)

# Apply Hadamard to first qubit
state = apply_single_qubit_gate(state, H, 2, 0)

# Apply CNOT
state = apply_cnot(state, 2, 0, 1)

# Calculate probabilities
probabilities = np.abs(state) ** 2

print("\n===== QUANTOVA EXPERIMENT =====")
print("Experiment: Quantum Entanglement")
print("\nBell State:", state)

for index, probability in enumerate(probabilities):
    binary = format(index, "02b")
    print(f"Probability of |{binary}>: {probability:.4f}")

print("===============================")
