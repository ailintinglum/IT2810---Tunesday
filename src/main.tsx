import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ApolloProvider } from '@apollo/client/react';
import { apolloClient } from './apollo/client';
import { SidebarProvider } from './contexts/SidebarContext';
import "./index.css";
import App from "./App.tsx";
import PlaylistPage from "./pages/PlaylistPage.tsx";
import SideBar from "./components/SideBar.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ApolloProvider client={apolloClient}>
      <SidebarProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <SideBar />
          <Routes>
            <Route path="/" element={<App />} />
            <Route path="/playlist" element={<PlaylistPage />} />
            <Route path="/playlist/custom/:name" element={<PlaylistPage />} />
          </Routes>
        </BrowserRouter>
      </SidebarProvider>
    </ApolloProvider>
  </StrictMode>
);
