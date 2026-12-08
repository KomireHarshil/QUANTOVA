
import numpy as np

from statevector import QuantumState
from gates import H, X, Y, Z, S, T, RX, RY, RZ
from gates import apply_single_qubit_gate, apply_cnot
from measurement import measure_probabilities, simulate_measurements


class QuantumSimulator:

    def __init__(self, num_qubits=1):

        self.num_qubits = num_qubits
        self.quantum_state = QuantumState(num_qubits)
        self.state = self.quantum_state.get_state()

    def apply_gate(self, gate, target_qubit):

        self.state = apply_single_qubit_gate(
            self.state,
            gate,
            self.num_qubits,
            target_qubit
        )

    def apply_cnot(self, control, target):

        self.state = apply_cnot(
            self.state,
            self.num_qubits,
            control,
            target
        )

    def probabilities(self):

        return measure_probabilities(self.state)

    def measure(self, shots=1000, seed=None):

        return simulate_measurements(
            self.state,
            self.num_qubits,
            shots,
            seed
        )

    def display(self):

        print("\n===== QUANTOVA SIMULATOR =====")

        for i, amplitude in enumerate(self.state):

            binary = format(i, f"0{self.num_qubits}b")
            probability = abs(amplitude) ** 2

            print(
                f"|{binary}> : "
                f"Amplitude = {amplitude}, "
                f"Probability = {probability:.4f}"
            )


if __name__ == "__main__":

    simulator = QuantumSimulator(2)

    # Create a Bell state
    simulator.apply_gate(H, 0)
    simulator.apply_cnot(0, 1)

    simulator.display()

    print("\nMeasurement Results:")
    print(simulator.measure(shots=1000, seed=42))
