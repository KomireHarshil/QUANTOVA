
import numpy as np


class QuantumState:

    def __init__(self, num_qubits=1):

        if num_qubits < 1:
            raise ValueError("At least one qubit is required.")

        self.num_qubits = num_qubits

        # Initialize quantum state
        self.state = np.zeros(2 ** num_qubits, dtype=complex)

        # Initial state: |00...0>
        self.state[0] = 1.0

    def get_state(self):
        return self.state

    def get_probabilities(self):
        return np.abs(self.state) ** 2

    def display(self):

        print("\n========== QUANTOVA ==========")
        print("      QUANTUM STATE ENGINE")
        print("==============================")

        for index, amplitude in enumerate(self.state):

            binary = format(index, f"0{self.num_qubits}b")
            probability = abs(amplitude) ** 2

            print(
                f"|{binary}> : "
                f"Amplitude = {amplitude}, "
                f"Probability = {probability:.4f}"
            )


if __name__ == "__main__":

    quantum = QuantumState(2)
    quantum.display()
