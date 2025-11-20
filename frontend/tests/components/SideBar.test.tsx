import { fireEvent, render, screen, waitFor, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SideBar from "@/components/SideBar";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { MemoryRouter } from "react-router-dom";
import { ApolloError } from "@apollo/client";
import { DELETE_PLAYLIST, CREATE_PLAYLIST } from "@/apollo/queries";

/**
 * Comprehensive test suite for SideBar covering:
 * - Happy paths: normal playlist operations, navigation, creation
 * - Error paths: API failures, callback errors, invalid data
 * - Edge cases: empty states, special characters, rapid interactions, deletion
 */

const mockUseQuery = vi.fn();
const mockUseMutation = vi.fn();
const mockNavigate = vi.fn();
const mockCreatePlaylist = vi.fn();
const mockDeletePlaylist = vi.fn();
const mockToggleSidebar = vi.fn();

vi.mock("@apollo/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@apollo/client")>();
  return {
    ...actual,
    useQuery: (...args: Parameters<typeof actual.useQuery>) => mockUseQuery(...args),
    useMutation: (...args: Parameters<typeof actual.useMutation>) => mockUseMutation(...args),
  };
});

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router-dom")>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("@/contexts/SidebarContext", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/contexts/SidebarContext")>();
  return {
    ...actual,
    useSidebar: () => ({
      isOpen: true,
      toggleSidebar: mockToggleSidebar,
    }),
  };
});

// Mock window.confirm and window.alert
const mockConfirm = vi.fn();
const mockAlert = vi.fn();

const sidebarTree = () => (
  <MemoryRouter initialEntries={["/"]}>
    <SidebarProvider>
      <SideBar />
    </SidebarProvider>
  </MemoryRouter>
);

const renderWithProviders = () => render(sidebarTree());

describe("SideBar", () => {
  beforeEach(() => {
    mockUseQuery.mockReset();
    mockUseMutation.mockReset();
    mockCreatePlaylist.mockReset();
    mockDeletePlaylist.mockReset();
    mockNavigate.mockReset();
    mockToggleSidebar.mockReset();
    mockConfirm.mockReset();
    mockAlert.mockReset();

    window.confirm = mockConfirm;
    window.alert = mockAlert;

    mockUseQuery.mockReturnValue({
      data: {
        playlists: [
          {
            id: "p-1",
            name: "Focus",
            songIds: [],
            songs: [],
          },
        ],
      },
      loading: false,
      error: undefined,
    });

    mockCreatePlaylist.mockResolvedValue({ data: { createPlaylist: { id: "p-2" } } });
    mockDeletePlaylist.mockResolvedValue({ data: { deletePlaylist: { id: "p-1" } } });
    mockUseMutation.mockImplementation((operation) => {
      // Match by comparing the query object directly (most reliable)
      if (operation === DELETE_PLAYLIST || operation.query === DELETE_PLAYLIST) {
        return [mockDeletePlaylist, {}];
      }
      if (operation === CREATE_PLAYLIST || operation.query === CREATE_PLAYLIST) {
        return [mockCreatePlaylist, {}];
      }
      
      // Fallback: check operation name
      if (operation.query?.definitions?.[0]?.kind === "OperationDefinition") {
        const operationName = operation.query.definitions[0].name?.value;
        if (operationName === "DeletePlaylist") {
          return [mockDeletePlaylist, {}];
        }
        if (operationName === "CreatePlaylist") {
          return [mockCreatePlaylist, {}];
        }
      }
      
      // Fallback: check query string
      const queryString = operation.query?.loc?.source?.body || "";
      if (queryString.includes("deletePlaylist") || queryString.includes("DeletePlaylist")) {
        return [mockDeletePlaylist, {}];
      }
      
      return [mockCreatePlaylist, {}];
    });
  });

  describe("Happy paths", () => {
    it("lists playlists returned from the query and navigates when selected", () => {
      renderWithProviders();

      // clicking playlist entry should navigate via useNavigate
      fireEvent.click(screen.getByRole("button", { name: /go to playlist focus/i }));
      expect(mockNavigate).toHaveBeenCalledWith("/playlist/custom/Focus");
    });

    it("opens the creation form and submits the new playlist name", async () => {
      renderWithProviders();

      fireEvent.click(screen.getByRole("button", { name: /create playlist/i }));
      const input = await screen.findByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: "Gym" } }); // type playlist name
      fireEvent.submit(input.closest("form")!);

      await waitFor(() =>
        expect(mockCreatePlaylist).toHaveBeenCalledWith(
          expect.objectContaining({
            variables: { input: { name: "Gym" } },
          }),
        ),
      );

      expect(screen.queryByLabelText(/input playlist name/i)).not.toBeInTheDocument();
    });

    it("allows cancelling playlist creation without submitting", async () => {
      renderWithProviders();

      fireEvent.click(screen.getByRole("button", { name: /create playlist/i }));
      const cancelButton = await screen.findByRole("button", { name: /cancel playlist creation/i });
      fireEvent.click(cancelButton);

      expect(screen.queryByLabelText(/input playlist name/i)).not.toBeInTheDocument();
    });

    it("displays playlists with cover images from first song", () => {
      mockUseQuery.mockReturnValue({
        data: {
          playlists: [
            {
              id: "p-1",
              name: "Focus",
              songIds: ["song-1"],
              songs: [
                {
                  id: "song-1",
                  cover: "cover.jpg",
                },
              ],
            },
          ],
        },
        loading: false,
        error: undefined,
      });

      renderWithProviders();
      const img = screen.getByAltText("Focus cover");
      expect(img).toBeInTheDocument();
      expect(img).toHaveAttribute("src", "cover.jpg");
    });

    it("displays playlists without cover images", () => {
      renderWithProviders();
      // Should render playlist even without cover
      expect(screen.getByText("Focus")).toBeInTheDocument();
    });

    it("toggles sidebar when toggle button is clicked", () => {
      renderWithProviders();
      const toggleButton = screen.getByRole("button", { name: /close sidebar/i });
      fireEvent.click(toggleButton);
      expect(mockToggleSidebar).toHaveBeenCalled();
    });

    it("handles playlist names with special characters in navigation", () => {
      mockUseQuery.mockReturnValue({
        data: {
          playlists: [
            {
              id: "p-1",
              name: "Rock & Roll",
              songIds: [],
              songs: [],
            },
          ],
        },
        loading: false,
        error: undefined,
      });

      renderWithProviders();
      fireEvent.click(screen.getByRole("button", { name: /go to playlist rock & roll/i }));
      expect(mockNavigate).toHaveBeenCalledWith("/playlist/custom/Rock%20%26%20Roll");
    });
  });

  describe("Error paths", () => {
    it("displays loading, error, and empty states from the playlist query", () => {
      mockUseQuery.mockReturnValue({
        data: undefined,
        loading: true,
        error: undefined,
      });
      const view = renderWithProviders();
      expect(screen.getByText(/loading playlists/i)).toBeInTheDocument();

      mockUseQuery.mockReturnValue({
        data: undefined,
        loading: false,
        error: new Error("boom"),
      });
      view.rerender(sidebarTree());
      expect(screen.getByText(/failed to load playlists/i)).toBeInTheDocument();

      mockUseQuery.mockReturnValue({
        data: { playlists: [] },
        loading: false,
        error: undefined,
      });
      view.rerender(sidebarTree());
      expect(screen.getByText(/no playlists yet/i)).toBeInTheDocument();
    });

    it("handles playlist creation errors with GraphQL errors", async () => {
      const graphQLError = new ApolloError({
        graphQLErrors: [{ message: "Playlist name already exists" }],
      });
      mockCreatePlaylist.mockRejectedValue(graphQLError);

      renderWithProviders();

      fireEvent.click(screen.getByRole("button", { name: /create playlist/i }));
      const input = await screen.findByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: "Duplicate" } });
      fireEvent.submit(input.closest("form")!);

      await waitFor(() => {
        expect(screen.getByText(/playlist name already exists/i)).toBeInTheDocument();
      });
    });

    it("handles playlist creation errors with network errors", async () => {
      const networkError = new ApolloError({
        networkError: new Error("Network request failed"),
      });
      mockCreatePlaylist.mockRejectedValue(networkError);

      renderWithProviders();

      fireEvent.click(screen.getByRole("button", { name: /create playlist/i }));
      const input = await screen.findByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: "Test" } });
      fireEvent.submit(input.closest("form")!);

      await waitFor(() => {
        expect(screen.getByText(/network error occurred/i)).toBeInTheDocument();
      });
    });

    it("handles playlist creation with result errors", async () => {
      mockCreatePlaylist.mockResolvedValue({
        data: null,
        errors: [{ message: "Validation failed" }],
      });

      renderWithProviders();

      fireEvent.click(screen.getByRole("button", { name: /create playlist/i }));
      const input = await screen.findByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: "Test" } });
      fireEvent.submit(input.closest("form")!);

      await waitFor(() => {
        expect(screen.getByText(/validation failed/i)).toBeInTheDocument();
      });
    });

    it("handles delete playlist errors gracefully", async () => {
      mockConfirm.mockReturnValue(true);
      const deleteError = new Error("Delete failed");
      mockDeletePlaylist.mockRejectedValue(deleteError);

      renderWithProviders();

      // Delete button is hidden until hover
      const deleteButton = screen.getByRole("button", { name: /delete playlist focus/i, hidden: true });
      fireEvent.click(deleteButton);

      await waitFor(
        () => {
          expect(mockAlert).toHaveBeenCalledWith("Failed to delete playlist: Delete failed");
        },
        { timeout: 2000 },
      );
    });

    it("handles navigation errors gracefully", () => {
      mockNavigate.mockImplementation(() => {
        throw new Error("Navigation failed");
      });
      const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

      renderWithProviders();

      // React will catch and log the error, but component should still render
      act(() => {
        try {
          fireEvent.click(screen.getByRole("button", { name: /go to playlist focus/i }));
        } catch (error) {
          // Error is expected, but component should still be functional
        }
      });

      // Component should still be rendered
      expect(screen.getByRole("button", { name: /go to playlist focus/i })).toBeInTheDocument();
      consoleErrorSpy.mockRestore();
    });

    it("handles missing playlist data gracefully", () => {
      mockUseQuery.mockReturnValue({
        data: { playlists: null },
        loading: false,
        error: undefined,
      });

      const { container } = renderWithProviders();
      expect(container.firstChild).toBeInTheDocument();
    });

    it("handles playlists with invalid structure", () => {
      mockUseQuery.mockReturnValue({
        data: {
          playlists: [
            { id: null, name: null, songIds: null, songs: null },
            { id: "p-2", name: "Valid", songIds: [], songs: [] },
          ],
        },
        loading: false,
        error: undefined,
      });

      renderWithProviders();
      expect(screen.getByText("Valid")).toBeInTheDocument();
    });
  });

  describe("Edge cases", () => {
    it("handles very long playlist names", () => {
      const longName = "A".repeat(200);
      mockUseQuery.mockReturnValue({
        data: {
          playlists: [
            {
              id: "p-1",
              name: longName,
              songIds: [],
              songs: [],
            },
          ],
        },
        loading: false,
        error: undefined,
      });

      renderWithProviders();
      expect(screen.getByText(longName)).toBeInTheDocument();
    });

    it("handles special characters in playlist names", () => {
      mockUseQuery.mockReturnValue({
        data: {
          playlists: [
            {
              id: "p-1",
              name: "Playlist < > & \" ' / ? # @ !",
              songIds: [],
              songs: [],
            },
          ],
        },
        loading: false,
        error: undefined,
      });

      renderWithProviders();
      expect(screen.getByText(/playlist < > &/i)).toBeInTheDocument();
    });

    it("handles unicode characters in playlist names", () => {
      mockUseQuery.mockReturnValue({
        data: {
          playlists: [
            {
              id: "p-1",
              name: "プレイリスト 中文 🎵 æøå",
              songIds: [],
              songs: [],
            },
          ],
        },
        loading: false,
        error: undefined,
      });

      renderWithProviders();
      expect(screen.getByText(/プレイリスト/i)).toBeInTheDocument();
    });

    it("handles rapid playlist creation attempts", async () => {
      renderWithProviders();

      fireEvent.click(screen.getByRole("button", { name: /create playlist/i }));
      const input = await screen.findByLabelText(/input playlist name/i);
      
      // Rapid submissions
      fireEvent.change(input, { target: { value: "Test" } });
      fireEvent.submit(input.closest("form")!);
      fireEvent.submit(input.closest("form")!);
      fireEvent.submit(input.closest("form")!);

      await waitFor(() => expect(mockCreatePlaylist).toHaveBeenCalled());
    });

    it("handles canceling after typing", async () => {
      renderWithProviders();

      fireEvent.click(screen.getByRole("button", { name: /create playlist/i }));
      const input = await screen.findByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: "Partial" } });
      
      const cancelButton = screen.getByRole("button", { name: /cancel playlist creation/i });
      fireEvent.click(cancelButton);

      expect(screen.queryByLabelText(/input playlist name/i)).not.toBeInTheDocument();
    });

    it("handles delete confirmation cancellation", () => {
      mockConfirm.mockReturnValue(false);

      renderWithProviders();

      // Delete button is hidden until hover
      const deleteButton = screen.getByRole("button", { name: /delete playlist focus/i, hidden: true });
      fireEvent.click(deleteButton);

      expect(mockConfirm).toHaveBeenCalled();
      expect(mockDeletePlaylist).not.toHaveBeenCalled();
    });

    it("handles delete confirmation acceptance", async () => {
      mockConfirm.mockReturnValue(true);

      renderWithProviders();

      // Delete button is hidden until hover
      const deleteButton = screen.getByRole("button", { name: /delete playlist focus/i, hidden: true });
      fireEvent.click(deleteButton);

      // First verify that confirm was called
      expect(mockConfirm).toHaveBeenCalled();

      // Then verify that deletePlaylist was called
      // Note: The mutation is async, so we need to wait for it
      await waitFor(
        () => {
          expect(mockDeletePlaylist).toHaveBeenCalled();
        },
        { timeout: 2000 },
      );
      
      // Verify the call arguments
      expect(mockDeletePlaylist).toHaveBeenCalledWith({
        variables: { id: "p-1" },
      });
    });

    it("handles multiple playlists with same name", () => {
      mockUseQuery.mockReturnValue({
        data: {
          playlists: [
            { id: "p-1", name: "Focus", songIds: [], songs: [] },
            { id: "p-2", name: "Focus", songIds: [], songs: [] },
          ],
        },
        loading: false,
        error: undefined,
      });

      renderWithProviders();
      const buttons = screen.getAllByRole("button", { name: /go to playlist focus/i });
      expect(buttons.length).toBe(2);
    });

    it("handles playlists with many songs", () => {
      const manySongs = Array.from({ length: 100 }, (_, i) => ({
        id: `song-${i}`,
        cover: `cover-${i}.jpg`,
      }));

      mockUseQuery.mockReturnValue({
        data: {
          playlists: [
            {
              id: "p-1",
              name: "Large Playlist",
              songIds: manySongs.map((s) => s.id),
              songs: manySongs,
            },
          ],
        },
        loading: false,
        error: undefined,
      });

      renderWithProviders();
      const img = screen.getByAltText("Large Playlist cover");
      expect(img).toHaveAttribute("src", "cover-0.jpg");
    });

    it("handles empty playlist names", () => {
      mockUseQuery.mockReturnValue({
        data: {
          playlists: [
            {
              id: "p-1",
              name: "",
              songIds: [],
              songs: [],
            },
          ],
        },
        loading: false,
        error: undefined,
      });

      renderWithProviders();
      const button = screen.getByRole("button", { name: /go to playlist/i });
      expect(button).toBeInTheDocument();
    });

    it("handles playlist creation with whitespace-only name", async () => {
      renderWithProviders();

      fireEvent.click(screen.getByRole("button", { name: /create playlist/i }));
      const input = await screen.findByLabelText(/input playlist name/i);
      fireEvent.change(input, { target: { value: "   " } });
      fireEvent.submit(input.closest("form")!);

      // Should not call createPlaylist with whitespace
      await waitFor(() => {
        expect(mockCreatePlaylist).not.toHaveBeenCalled();
      });
    });

    it("handles image load errors gracefully", () => {
      mockUseQuery.mockReturnValue({
        data: {
          playlists: [
            {
              id: "p-1",
              name: "Focus",
              songIds: ["song-1"],
              songs: [
                {
                  id: "song-1",
                  cover: "invalid-url.jpg",
                },
              ],
            },
          ],
        },
        loading: false,
        error: undefined,
      });

      renderWithProviders();
      const img = screen.getByAltText("Focus cover");
      expect(img).toBeInTheDocument();
      
      // Simulate image error
      fireEvent.error(img);
      // Image should still be in document
      expect(img).toBeInTheDocument();
    });
  });

  describe("Snapshots", () => {
    it("matches snapshot with playlists", () => {
      const { container } = renderWithProviders();
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot with empty playlists", () => {
      mockUseQuery.mockReturnValue({
        data: { playlists: [] },
        loading: false,
        error: undefined,
      });

      const { container } = renderWithProviders();
      expect(container.firstChild).toMatchSnapshot();
    });

    it("matches snapshot with error state", () => {
      mockUseQuery.mockReturnValue({
        data: undefined,
        loading: false,
        error: new Error("Error"),
      });

      const { container } = renderWithProviders();
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
