
import numpy as np


def measure_probabilities(state):

    state = np.asarray(state, dtype=complex)

    if state.ndim != 1 or len(state) == 0:
        raise ValueError("Invalid quantum state.")

    if not np.all(np.isfinite(state)):
        raise ValueError("State contains invalid values.")

    norm = np.sum(np.abs(state) ** 2)

    if not np.isclose(norm, 1.0):
        raise ValueError("Quantum state must be normalized.")

    return np.abs(state) ** 2


def simulate_measurements(state, num_qubits, shots=1000, seed=None):

    if num_qubits < 1:
        raise ValueError("At least one qubit is required.")

    if shots < 1:
        raise ValueError("Shots must be positive.")

    state = np.asarray(state, dtype=complex)

    if state.shape != (2 ** num_qubits,):
        raise ValueError("Invalid statevector size.")

    probabilities = measure_probabilities(state)

    rng = np.random.default_rng(seed)

    outcomes = rng.choice(
        len(probabilities),
        size=shots,
        p=probabilities
    )

    counts = {}

    for outcome in outcomes:

        binary = format(outcome, f"0{num_qubits}b")
        counts[binary] = counts.get(binary, 0) + 1

    return counts


if __name__ == "__main__":

    # Bell state: (|00> + |11>) / sqrt(2)

    bell_state = np.array([
        1 / np.sqrt(2),
        0,
        0,
        1 / np.sqrt(2)
    ], dtype=complex)

    results = simulate_measurements(
        bell_state,
        num_qubits=2,
        shots=1000,
        seed=42
    )

    print("\n===== QUANTOVA MEASUREMENT ENGINE =====")
    print("Experiment: Bell State Measurement")
    print("Total Measurements: 1000")

    for outcome in ["00", "01", "10", "11"]:

        count = results.get(outcome, 0)
        percentage = (count / 1000) * 100

        print(
            f"|{outcome}> : "
            f"{count} times ({percentage:.2f}%)"
        )

    print("======================================")
