import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect, vi } from "vitest";
import api from "../api/axiosConfig";
import Login from "../pages/Login.jsx";
import Signup from "../pages/Signup.jsx";
import ProtectedLayout from "../components/ProtectedLayout.jsx";

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/resume-upload" element={<p>Signed in</p>} />
        <Route element={<ProtectedLayout />}>
          <Route path="/match" element={<p>Private page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

async function submit(button) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Email"), "a@b.com");
  await user.type(screen.getByLabelText("Password"), "secret123");
  await user.click(screen.getByRole("button", { name: button }));
}

describe("authentication", () => {
  it.each([
    ["/login", "Log In", "/auth/login"],
    ["/signup", "Sign Up", "/auth/signup"],
  ])("%s saves the token and moves on", async (path, button, endpoint) => {
    const post = vi.spyOn(api, "post").mockResolvedValue({ data: { token: "abc" } });
    renderAt(path);
    await submit(button);

    expect(await screen.findByText("Signed in")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith(endpoint, { email: "a@b.com", password: "secret123" });
    expect(localStorage.getItem("token")).toBe("abc");
  });

  it("shows the server error and stores no token", async () => {
    vi.spyOn(api, "post").mockRejectedValue({
      response: { data: { error: "Invalid email or password" } },
    });
    renderAt("/login");
    await submit("Log In");

    expect(await screen.findByText("Invalid email or password")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("tells the user when the session expired", () => {
    renderAt("/login?expired=1");
    expect(screen.getByText(/session expired/i)).toBeInTheDocument();
  });

  it("redirects to login without a token", () => {
    renderAt("/match");
    expect(screen.queryByText("Private page")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Log In" })).toBeInTheDocument();
  });

  it("logs out and clears the token", async () => {
    localStorage.setItem("token", "abc");
    renderAt("/match");
    await userEvent.click(screen.getByRole("button", { name: "Log Out" }));

    expect(localStorage.getItem("token")).toBeNull();
    expect(screen.getByRole("button", { name: "Log In" })).toBeInTheDocument();
  });
});
