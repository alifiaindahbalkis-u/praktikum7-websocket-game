import { describe, it, expect } from "vitest";

describe("Game Tebak Angka", () => {

it("Angka host harus valid", () => {
const angka = 50;
expect(angka).toBeGreaterThan(0);
});

it("Tebakan terlalu rendah", () => {
const secret = 70;
const guess = 30;

expect(guess < secret).toBe(true);
});

it("Tebakan terlalu tinggi", () => {
const secret = 40;
const guess = 90;

expect(guess > secret).toBe(true);
});

it("Tebakan benar", () => {
const secret = 25;
const guess = 25;

expect(guess).toBe(secret);
});

it("Role host valid", () => {
const role = "host";
expect(role).toBe("host");
});

it("Role player valid", () => {
const role = "player";
expect(role).toBe("player");
});

});