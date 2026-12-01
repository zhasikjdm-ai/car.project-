import type { Metadata } from "next";
import { AuthForm } from "@/components/forms/AuthForm";
import { Container } from "@/components/ui/ui";

export const metadata: Metadata = { title: "Регистрация" };

export default function RegisterPage() {
  return (
    <Container className="py-12">
      <AuthForm mode="register" />
    </Container>
  );
}
