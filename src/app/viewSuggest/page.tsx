import { Container, Row, Col, Table } from "react-bootstrap";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { adminProtectedPage } from "@/lib/page-protection";
import ViewSuggestMapButton from "@/components/ViewSuggestMapButton";

/* Render the list of feature suggestions for the admin . */
const viewSuggestPage = async () => {

  // Protect the page, only admins can access it.
  const session = await auth();
  adminProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
    '/viewSuggest'
  );

  const suggestions = await prisma.featureSuggestion.findMany({});
  const users = await prisma.user.findMany({});
  
  return (
    <main>
      <Container id="list" fluid className="py-3">
        <Row>
          <Col>
            <h1>List Stuff Admin</h1>
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Comments</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Suggested By</th>
                </tr>
              </thead>
              <tbody>
                {suggestions.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.comments}</td>
                    <td>{s.type}</td>
                    <td>
                      <ViewSuggestMapButton latitude={s.latitude} longitude={s.longitude}/>
                    </td>
                    <td>{(users.find((u) => u.id === s.userId))?.email}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Col>
        </Row>
      </Container>
    </main>
  );
};

export default viewSuggestPage;
