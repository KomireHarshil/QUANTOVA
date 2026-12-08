
from circuit import QuantumCircuit

# Create a 2-qubit quantum circuit
qc = QuantumCircuit(2)

# Apply three quantum gates
qc.h(0)
qc.x(1)
qc.cnot(0, 1)

# Execute the circuit
results = qc.run(shots=1000, seed=42)

print("\n===== QUANTOVA CIRCUIT TEST =====")

print("Operations:")
for operation in results["operations"]:
    print(operation)

print("\nProbabilities:")
print(results["probabilities"])

print("\nMeasurement Results:")
print(results["measurements"])

print("\nFinal Statevector:")
print(results["statevector"])
