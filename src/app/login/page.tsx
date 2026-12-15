import Container from "@/components/layout/Container";
import AuthForm from "@/components/auth/AuthForm";

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <Container className="py-12 sm:py-16">
      <AuthForm mode="login" nextPath={params.next} initialError={params.error} />
    </Container>
  );
}
