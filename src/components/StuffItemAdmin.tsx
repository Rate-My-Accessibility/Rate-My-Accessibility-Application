import { deleteStuff } from '@/lib/dbActions';
import { Stuff } from '@prisma/client';

/* Renders a single row in the List Stuff table. See list/page.tsx. */
const StuffItemAdmin = ({ name, location, feature, quantity, owner, id }: Stuff) => (
  <tr>
    <td>{name}</td>
    <td>{location}</td>
    <td>{feature}</td>
    <td>{quantity}</td>
    <td>{owner}</td>
    <td>
      <a href={`/edit/${id}`}>Edit</a>
      <form action={deleteStuff.bind(null, id)} style={{ display: 'inline' }}>
        <button type="submit" className="btn btn-danger btn-sm ms-3">
          Delete
        </button>
      </form>
    </td>
  </tr>
);

export default StuffItemAdmin;
