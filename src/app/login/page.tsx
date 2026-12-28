import { GraduationCap } from "lucide-react";
import { login } from "@/actions/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { erro } = await searchParams;
  return (
    <main className="min-h-dvh grid place-items-center p-5">
      <form
        action={login}
        className="w-full max-w-sm rounded-2xl border bg-card p-8 shadow-sm space-y-5"
      >
        <div className="flex items-center gap-2 text-primary font-semibold">
          <GraduationCap /> IT School CRM
        </div>
        <h1 className="font-bold text-2xl">Entrar na sua conta</h1>
        {erro && (
          <p role="alert" className="text-sm text-destructive">
            {erro === "perfil"
              ? "Sua conta precisa de um perfil vinculado à organização. Fale com o administrador."
              : "Confira seu e-mail e senha e tente novamente."}
          </p>
        )}
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Senha</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </div>
        <Button className="w-full" type="submit">
          Entrar
        </Button>
      </form>
    </main>
  );
}
