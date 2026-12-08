
import numpy as np


# Basic single-qubit quantum gates

X = np.array([
    [0, 1],
    [1, 0]
], dtype=complex)

Y = np.array([
    [0, -1j],
    [1j, 0]
], dtype=complex)

Z = np.array([
    [1, 0],
    [0, -1]
], dtype=complex)

H = (1 / np.sqrt(2)) * np.array([
    [1, 1],
    [1, -1]
], dtype=complex)

S = np.array([
    [1, 0],
    [0, 1j]
], dtype=complex)

T = np.array([
    [1, 0],
    [0, np.exp(1j * np.pi / 4)]
], dtype=complex)


def RX(theta):
    return np.array([
        [np.cos(theta / 2), -1j * np.sin(theta / 2)],
        [-1j * np.sin(theta / 2), np.cos(theta / 2)]
    ], dtype=complex)


def RY(theta):
    return np.array([
        [np.cos(theta / 2), -np.sin(theta / 2)],
        [np.sin(theta / 2), np.cos(theta / 2)]
    ], dtype=complex)


def RZ(theta):
    return np.array([
        [np.exp(-1j * theta / 2), 0],
        [0, np.exp(1j * theta / 2)]
    ], dtype=complex)


def apply_single_qubit_gate(state, gate, num_qubits, target_qubit):

    if not 0 <= target_qubit < num_qubits:
        raise ValueError("Invalid target qubit.")

    if np.asarray(state).shape != (2 ** num_qubits,):
        raise ValueError("Invalid statevector size.")

    result = np.array(state, dtype=complex, copy=True)

    bit_position = num_qubits - 1 - target_qubit
    mask = 1 << bit_position

    for index in range(2 ** num_qubits):

        if (index & mask) == 0:

            paired_index = index | mask

            a = result[index]
            b = result[paired_index]

            result[index] = gate[0, 0] * a + gate[0, 1] * b
            result[paired_index] = gate[1, 0] * a + gate[1, 1] * b

    return result

def apply_cnot(state, num_qubits, control_qubit, target_qubit):

    if control_qubit == target_qubit:
        raise ValueError("Control and target must be different.")

    if not (0 <= control_qubit < num_qubits):
        raise ValueError("Invalid control qubit.")

    if not (0 <= target_qubit < num_qubits):
        raise ValueError("Invalid target qubit.")

    result = np.array(state, dtype=complex, copy=True)

    if result.shape != (2 ** num_qubits,):
        raise ValueError("Invalid statevector size.")

    control_mask = 1 << (num_qubits - 1 - control_qubit)
    target_mask = 1 << (num_qubits - 1 - target_qubit)

    for index in range(2 ** num_qubits):

        if (index & control_mask) and not (index & target_mask):

            paired_index = index | target_mask

            result[index], result[paired_index] = (
                result[paired_index],
                result[index]
            )

    return result
