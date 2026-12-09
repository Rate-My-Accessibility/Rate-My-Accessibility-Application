import { auth } from "@/lib/auth";
import { loggedInProtectedPage } from "@/lib/page-protection";
import SuggestFeatureForm from '@/components/SuggestFeatureForm';

const suggestPage = async () => {
  
  const session = await auth();
  loggedInProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
    '/suggest'
  );

  return (
    <main>
      <SuggestFeatureForm />
    </main>
  );
};

export default suggestPage;
