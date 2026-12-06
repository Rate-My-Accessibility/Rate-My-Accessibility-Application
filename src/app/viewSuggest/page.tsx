import { Container } from "react-bootstrap";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { adminProtectedPage } from "@/lib/page-protection";

/* Render the list of feature suggestions for the admin . */
const viewSuggestPage = async () => {

  // Protect the page, only admins can access it.
  const session = await auth();
  adminProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );
  
  return (
    <main>
      
    </main>
  );
};

export default viewSuggestPage;
