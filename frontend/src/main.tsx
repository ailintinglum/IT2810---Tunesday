

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ApolloProvider } from "@apollo/client";
import "./index.css";
import App from "./App.tsx";
import PlaylistPage from "./pages/PlaylistPage.tsx";
import SearchResultsPage from "./pages/SearchResultsPage.tsx";
import SideBar from "./components/SideBar.tsx";
import BottomNavigation from "./components/BottomNavigation.tsx";
import { apolloClient } from "./apollo/client.ts";
import { SidebarProvider } from "./contexts/SidebarContext.tsx";
import MyPlaylists from "./pages/MyPlaylists.tsx";
import FavouritesPage from "./pages/FavouritesPage.tsx";
import StatsPage from "./pages/StatsPage.tsx";

/**
 * main.tsx is the entry point for bootstrapping the application.
 * It renders the App component into the DOM
 */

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
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/playlists" element={<MyPlaylists />} />
            <Route path="/favourites" element={<FavouritesPage />} />
            <Route path="/statistics" element={<StatsPage />} />
          </Routes>
          <BottomNavigation />
        </BrowserRouter>
      </SidebarProvider>
    </ApolloProvider>
  </StrictMode>,
);
