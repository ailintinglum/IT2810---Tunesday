import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SideBar from "../../src/components/SideBar";
import { SidebarProvider } from "../../src/contexts/SidebarContext";
import { MemoryRouter } from "react-router-dom";

/**
 * Validates the sidebar's playlist list + creation workflow, ensuring navigation,
 * Apollo interactions, and form visibility all behave consistently.
 */

const mockUseQuery = vi.fn();
const mockUseMutation = vi.fn();
const mockNavigate = vi.fn();
const mockCreatePlaylist = vi.fn();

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
    mockNavigate.mockReset();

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
    mockUseMutation.mockReturnValue([mockCreatePlaylist, {}]);
  });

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

  it("matches snapshot with playlists", () => {
    const { container } = renderWithProviders();
    expect(container.firstChild).toMatchSnapshot();
  });

  it("allows cancelling playlist creation without submitting", async () => {
    renderWithProviders();

    fireEvent.click(screen.getByRole("button", { name: /create playlist/i }));
    const cancelButton = await screen.findByRole("button", { name: /cancel playlist creation/i });
    fireEvent.click(cancelButton);

    expect(screen.queryByLabelText(/input playlist name/i)).not.toBeInTheDocument();
  });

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
});
