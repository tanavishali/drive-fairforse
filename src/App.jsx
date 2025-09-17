import { BrowserRouter, Routes, Route } from "react-router-dom";
import SidebarLayout from "./layouts/SidebarLayout";

import Home from "./pages/Home";
import MyDrive from "./pages/MyDrive";
import Recent from "./pages/Recent";
import Starred from "./pages/Starred";
import Spam from "./pages/Spam";
import Bin from "./pages/Bin";
import Storage from "./pages/Storage";
import NotFound from "./pages/NotFound";
import FolderView from "./pages/FolderView";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SidebarLayout />}>
          <Route index element={<Home />} />
          <Route path="my-drive" element={<MyDrive />} />
          <Route path="folder/:id" element={<FolderView />} />

          <Route path="recent" element={<Recent />} />
          <Route path="starred" element={<Starred />} />
          <Route path="spam" element={<Spam />} />
          <Route path="bin" element={<Bin />} />
          <Route path="storage" element={<Storage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
