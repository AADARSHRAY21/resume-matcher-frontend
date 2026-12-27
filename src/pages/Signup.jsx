import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axiosConfig";
import Card from "../components/ui/Card.jsx";
import Input from "../components/ui/Input.jsx";
import Button from "../components/ui/Button.jsx";
import PageTransition from "../components/motion/PageTransition";
import errorMessage from "../api/errorMessage";

function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await api.post("/auth/signup", { email, password });
      localStorage.setItem("token", response.data.token);
      navigate("/resume-upload");
    } catch (err) {
      setError(errorMessage(err, "Signup failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-sm flex flex-col gap-5">
        <h2 className="text-2xl">Sign Up</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Creating account..." : "Sign Up"}
          </Button>
        </form>
        {error && <p className="text-sm text-gap">{error}</p>}
                <p className="text-sm text-text-muted text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-signal hover:text-signal-hover underline-offset-4 hover:underline transition-colors">
            Log in
          </Link>
        </p>
      </Card>
    </div>
    </PageTransition>
  );
}

export default Signup;