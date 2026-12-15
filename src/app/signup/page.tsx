import Container from "@/components/layout/Container";
import AuthForm from "@/components/auth/AuthForm";

interface SignupPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const params = await searchParams;

  return (
    <Container className="py-12 sm:py-16">
      <AuthForm mode="signup" nextPath={params.next} initialError={params.error} />
    </Container>
  );
}
