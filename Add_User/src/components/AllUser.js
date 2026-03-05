import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Home() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/");
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error(error);
    }
  };

  const deleteUser = async (id) => {
    const confirmDelete = window.confirm("Delete this user?");
    if (!confirmDelete) return;

    await fetch(`http://127.0.0.1:8000/user/${id}`, { method: "DELETE" });
    fetchUsers();
  };

  const viewUser = async (id) => {
    const res = await fetch(`http://127.0.0.1:8000/user/${id}`);
    const data = await res.json();
    setSelectedUser(data);
    setShowModal(true);
  };

  const updateUser = (id) => {
    navigate(`/update/${id}`);
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const searchUsers = async (value) => {
    setSearch(value);

    if (value === "") {
      fetchUsers();
      return;
    }

    const res = await fetch(`http://127.0.0.1:8000/search?query=${value}`);

    const data = await res.json();
    setUsers(data);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-10">
      {/* HEADER */}

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Registered Users</h1>

        <button
          onClick={logout}
          className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
        >
          Logout
        </button>
      </div>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => searchUsers(e.target.value)}
          // onChangeCapture={(e) => setSearch(e.target.value)}
          className="w-full p-3 border rounded-lg shadow-sm"
        />
        {/* <button onClick={()=>searchUsers(setSearch)}>Search</button> */}
      </div>

      {/* TABLE CARD */}

      <div className="bg-white shadow-xl rounded-2xl overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-indigo-600 text-white text-left">
            <tr>
              <th className="px-6 py-3">#</th>
              <th className="px-6 py-3">ID</th>
              <th className="px-6 py-3">User</th>
              <th className="px-6 py-3">Email</th>
              <th className="px-6 py-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user, index) => (
              <tr
                key={user.id}
                className="border-b hover:bg-gray-50 transition"
              >
                <td className="px-6 py-4">{index + 1}</td>

                <td className="px-6 py-4">{user.id}</td>

                <td className="px-6 py-4">
                  <Link
                    to={`/address/${user.id}`}
                    className="flex items-center gap-3 text-indigo-600 hover:underline"
                  >
                    {user.name}
                  </Link>
                </td>

                <td className="px-6 py-4 text-gray-600">{user.email}</td>

                <td className="px-6 py-4 flex gap-2 justify-center">
                  <button
                    onClick={() => viewUser(user.id)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-sm transition"
                  >
                    View
                  </button>

                  <button
                    onClick={() => updateUser(user.id)}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-lg text-sm transition"
                  >
                    Update
                  </button>

                  <button
                    onClick={() => deleteUser(user.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm transition"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}

      {showModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-8 rounded-2xl w-96 shadow-xl">
            <h2 className="text-xl font-bold mb-4 text-center">User Details</h2>

            <div className="space-y-2 mb-6">
              <p>
                <span className="font-semibold">ID:</span> {selectedUser.id}
              </p>

              <p>
                <span className="font-semibold">Name:</span> {selectedUser.name}
              </p>

              <p>
                <span className="font-semibold">Email:</span>{" "}
                {selectedUser.email}
              </p>
            </div>

            <div className="mb-6">
              <p className="font-semibold mb-2">Addresses</p>

              {selectedUser.addresses?.length > 0 ? (
                <ul className="space-y-2">
                  {selectedUser.addresses.map((addr, index) => (
                    <li
                      key={index}
                      className="bg-gray-100 px-3 py-2 rounded-lg text-sm"
                    >
                      {addr.address}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500 text-sm">No address available</p>
              )}
            </div>

            <button
              onClick={() => setShowModal(false)}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;
