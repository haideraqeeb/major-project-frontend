import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { setAuthed } from "@/lib/auth";

type LocationState = {
  from?: {
    pathname: string;
  };
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const from = (location.state as LocationState | null)?.from?.pathname || "/dashboard";

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthed(true);
    navigate(from, { replace: true });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container flex min-h-screen items-center justify-center px-6 py-12">
        <Card className="surface-card w-full max-w-md border-border">
          <CardHeader className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/10 border border-cyan-500/30">
                <Scale className="h-5 w-5 text-cyan-500" />
              </div>
              <div>
                <CardTitle>VerbaLegal</CardTitle>
                <CardDescription>Sign in to continue</CardDescription>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Dummy login for frontend only. Use any email and password.
            </p>
          </CardHeader>
          <CardContent>
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@lawfirm.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                Sign In
              </Button>
              <div className="text-center text-sm text-muted-foreground">
                <Link to="/" className="underline underline-offset-4 hover:text-foreground">
                  Back to landing page
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
