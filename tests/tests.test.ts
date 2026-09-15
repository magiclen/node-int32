import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
    add,
    divide,
    multiply,
    pow,
    rotateLeft,
    rotateRight,
    shiftLeft,
    shiftRight,
    shiftRightUnsigned,
    subtract,
} from "../src/index.ts";

describe("Arithmetic", () => {
    it("adds step by step and wraps on overflow", () => {
        let n = 0;
        for (let i = 0; i < 10000; ++i) {
            n = add(n, 98766455);
        }
        assert.equal(-177928080, n);
    });

    it("adds and subtracts signed integers with wrapping", () => {
        assert.equal(3, add(1, 2));
        assert.equal(-2147483648, add(2147483647, 1));
        assert.equal(-1, subtract(1, 2));
        assert.equal(2147483647, subtract(-2147483648, 1));
    });

    it("multiplies signed integers with wrapping", () => {
        assert.equal(12, multiply(2, 6));
        assert.equal(-12, multiply(-2, 6));
        assert.equal(-2, multiply(2147483647, 2));
    });

    it("divides toward zero and wraps the minimum integer", () => {
        assert.equal(1, divide(6, 4));
        assert.equal(-1, divide(-6, 4));
        assert.equal(-1, divide(6, -4));
        assert.equal(-2147483648, divide(-2147483648, -1));
    });

    it("raises integers to nonnegative powers with wrapping", () => {
        assert.equal(8, pow(2, 3));
        assert.equal(-8, pow(-2, 3));
        assert.equal(1, pow(2, 0));
        assert.equal(-2147483648, pow(2, 31));
        assert.equal(0, pow(2, 32));
    });

    it("keeps the existing conversion to signed 32-bit integers", () => {
        assert.equal(-2147483648, add(2147483648, 0));
        assert.equal(3, add(1.9, 2.9));
    });
});

describe("Shift", () => {
    it("shifts left with wrapping", () => {
        assert.equal(20, shiftLeft(5, 2));
        assert.equal(1, shiftLeft(1, 0));
        assert.equal(-2147483648, shiftLeft(1, 31));
        assert.equal(1, shiftLeft(1, 32));
    });

    it("shifts right with sign extension", () => {
        assert.equal(1, shiftRight(5, 2));
        assert.equal(-3, shiftRight(-5, 1));
        assert.equal(-5, shiftRight(-5, 0));
        assert.equal(-1, shiftRight(-5, 31));
        assert.equal(-5, shiftRight(-5, 32));
    });

    it("shifts right with zero fill and keeps a signed result", () => {
        assert.equal(2147483645, shiftRightUnsigned(-5, 1));
        assert.equal(-1, shiftRightUnsigned(-1, 0));
        assert.equal(1, shiftRightUnsigned(-1, 31));
        assert.equal(-1, shiftRightUnsigned(-1, 32));
    });
});

describe("Rotate", () => {
    it("rotates right", () => {
        const n = rotateRight(0b00000000000000000000000100000001, 8);
        assert.equal(0b00000001000000000000000000000001, n);
    });

    it("rotates left", () => {
        const n = rotateLeft(0b10000000000000000000000100000000, 1);
        assert.equal(0b00000000000000000000001000000001, n);
    });

    it("uses the low five bits of the rotation count", () => {
        assert.equal(1, rotateLeft(1, 0));
        assert.equal(-2147483648, rotateLeft(1, 31));
        assert.equal(1, rotateLeft(1, 32));
        assert.equal(1, rotateRight(1, 0));
        assert.equal(2, rotateRight(1, 31));
        assert.equal(1, rotateRight(1, 32));
    });
});

describe("Range errors", () => {
    it("rejects a zero divisor after integer conversion", () => {
        for (const divisor of [0, 0.5]) {
            assert.throws(() => divide(1, divisor), {
                name: "RangeError",
                message: "the divisor must not be zero",
            });
        }
        assert.equal(2, divide(4, 2));
    });

    it("rejects a negative exponent", () => {
        assert.throws(() => pow(2, -1), {
            name: "RangeError",
            message: "the exponent of an integer number must not be smaller than zero",
        });
    });

    it("rejects a negative shift count", () => {
        assert.throws(() => shiftLeft(1, -1), {
            name: "RangeError",
            message: "the bit count for shift must not be smaller than zero",
        });
    });

    it("rejects a negative rotation count", () => {
        assert.throws(() => rotateRight(1, -1), {
            name: "RangeError",
            message: "the bit count for rotation must not be smaller than zero",
        });
    });
});
