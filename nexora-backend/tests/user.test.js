/**
 * @file user.test.js
 * @description Tests for User module — controller
 *
 * Structure
 * ├── getAllUsers
 * └── getUserById
 */

import { jest } from "@jest/globals";

// ── Mock User model ───────────────────────────────────────────────────────────
const mockFind    = jest.fn();
const mockFindById = jest.fn();

jest.unstable_mockModule("../src/modules/auth/user.model.js", () => ({
  default: {
    find:    mockFind,
    findById: mockFindById,
  },
}));

const { getAllUsers, getUserById } = await import("../src/modules/user/user.controller.js");

// ── Helpers ───────────────────────────────────────────────────────────────────
const res = () => {
  const r = {};
  r.status = jest.fn().mockReturnValue(r);
  r.json   = jest.fn().mockReturnValue(r);
  return r;
};

// Chainable query stub
const chain = (val) => ({
  sort:   jest.fn().mockResolvedValue(val),
  select: jest.fn().mockResolvedValue(val),
});

const SAMPLE_USER = {
  _id: "user_001", fullName: "Alice Smith", email: "alice@example.com",
  role: "employee", isActive: true,
};

beforeEach(() => jest.clearAllMocks());

// =============================================================================
// getAllUsers
// =============================================================================
describe("getAllUsers", () => {
  describe("positive", () => {
    test("200 — returns list of users", async () => {
      mockFind.mockReturnValue(chain([SAMPLE_USER]));
      const r = res();
      await getAllUsers({}, r, jest.fn());
      expect(r.status).toHaveBeenCalledWith(200);
      expect(r.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: "Users fetched successfully", data: [SAMPLE_USER] })
      );
    });

    test("200 — returns empty array when no users", async () => {
      mockFind.mockReturnValue(chain([]));
      const r = res();
      await getAllUsers({}, r, jest.fn());
      expect(r.status).toHaveBeenCalledWith(200);
      expect(r.json).toHaveBeenCalledWith(expect.objectContaining({ data: [] }));
    });

    test("excludes password field from query", async () => {
      mockFind.mockReturnValue(chain([SAMPLE_USER]));
      await getAllUsers({}, res(), jest.fn());
      expect(mockFind).toHaveBeenCalledWith({}, "-password");
    });
  });

  describe("negative", () => {
    test("calls next(error) when DB throws", async () => {
      mockFind.mockReturnValue({ sort: jest.fn().mockRejectedValue(new Error("DB error")) });
      const next = jest.fn();
      await getAllUsers({}, res(), next);
      expect(next).toHaveBeenCalled();
    });
  });

  describe("edge", () => {
    test("sorts by createdAt descending", async () => {
      const sortMock = jest.fn().mockResolvedValue([SAMPLE_USER]);
      mockFind.mockReturnValue({ sort: sortMock });
      await getAllUsers({}, res(), jest.fn());
      expect(sortMock).toHaveBeenCalledWith({ createdAt: -1 });
    });
  });
});

// =============================================================================
// getUserById
// =============================================================================
describe("getUserById", () => {
  describe("positive", () => {
    test("200 — returns user when found", async () => {
      mockFindById.mockReturnValue(chain(SAMPLE_USER));
      const r = res();
      await getUserById({ params: { id: "user_001" } }, r, jest.fn());
      expect(r.status).toHaveBeenCalledWith(200);
      expect(r.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: "User fetched successfully", data: SAMPLE_USER })
      );
    });
  });

  describe("negative", () => {
    test("404 — user not found", async () => {
      mockFindById.mockReturnValue(chain(null));
      const r = res();
      await getUserById({ params: { id: "bad_id" } }, r, jest.fn());
      expect(r.status).toHaveBeenCalledWith(404);
      expect(r.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: "User not found" })
      );
    });

    test("calls next(error) when DB throws", async () => {
      mockFindById.mockReturnValue({ select: jest.fn().mockRejectedValue(new Error("Cast error")) });
      const next = jest.fn();
      await getUserById({ params: { id: "bad" } }, res(), next);
      expect(next).toHaveBeenCalled();
    });
  });

  describe("edge", () => {
    test("passes exact id to findById", async () => {
      mockFindById.mockReturnValue(chain(SAMPLE_USER));
      await getUserById({ params: { id: "user_001" } }, res(), jest.fn());
      expect(mockFindById).toHaveBeenCalledWith("user_001");
    });

    test("excludes password field", async () => {
      const selectMock = jest.fn().mockResolvedValue(SAMPLE_USER);
      mockFindById.mockReturnValue({ select: selectMock });
      await getUserById({ params: { id: "user_001" } }, res(), jest.fn());
      expect(selectMock).toHaveBeenCalledWith("-password");
    });
  });
});
