import type { Metadata } from "next";
import { AuthForm } from "@/components/forms/AuthForm";
import { Container } from "@/components/ui/ui";

export const metadata: Metadata = { title: "Вход" };

export default function LoginPage() {
  return (
    <Container className="py-12">
      <AuthForm mode="login" />
    </Container>
  );
}
