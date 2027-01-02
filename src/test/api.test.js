import { describe, it, expect, vi, afterEach } from "vitest";
import api from "../api/axiosConfig";

const realAdapter = api.defaults.adapter;
afterEach(() => {
  api.defaults.adapter = realAdapter;
});

// Fake the network only, so the real interceptors still run
const respond401 = () => {
  api.defaults.adapter = (config) =>
    Promise.reject({ config, response: { status: 401 } });
};

describe("axios interceptors", () => {
  it("attaches the saved token", async () => {
    localStorage.setItem("token", "abc");
    api.defaults.adapter = async (config) => ({ data: {}, status: 200, headers: {}, config });

    const res = await api.get("/anything");
    expect(res.config.headers.Authorization).toBe("Bearer abc");
  });

  it("clears the token and redirects on 401", async () => {
    const assign = vi.fn();
    vi.stubGlobal("location", { assign });
    localStorage.setItem("token", "abc");
    respond401();

    await expect(api.post("/match/analyze")).rejects.toBeTruthy();
    expect(localStorage.getItem("token")).toBeNull();
    expect(assign).toHaveBeenCalledWith("/login?expired=1");
  });

  it("does not redirect when login itself returns 401", async () => {
    const assign = vi.fn();
    vi.stubGlobal("location", { assign });
    respond401();

    await expect(api.post("/auth/login")).rejects.toBeTruthy();
    expect(assign).not.toHaveBeenCalled();
  });
});
