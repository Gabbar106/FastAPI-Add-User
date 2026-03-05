import { Routes, Route } from "react-router-dom";
import Create from "./components/Create";
import Login from "./components/Login";
import AllUser from "./components/AllUser";
import ViewUser from "./components/actions/view";
import Update from "./components/actions/Update";
import Address from "./components/Address";

function App(){
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Create />} />
      <Route path="/allUser" element={<AllUser />} />
      <Route path="/user/:id" element={<ViewUser />} />
      <Route path="/update/:id" element={<Update />} />
      <Route path="/address/:userId" element={<Address />} />
    </Routes>
  );
}
export default App;