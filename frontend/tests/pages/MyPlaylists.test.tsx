import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import MyPlaylists from "@/pages/MyPlaylists";
/**
 * MyPlaylists page test suite ensures expected behaviour remains stable.
 */

const mockUseQuery = vi.fn();
const mockUseMutation = vi.fn();
const mockNavigate = vi.fn();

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

vi.mock("@/components/ResponsiveLayout", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/MainButton", () => ({
  __esModule: true,
  default: ({
    onClick,
    "aria-label": ariaLabel,
    icon,
  }: {
    onClick?: () => void;
    "aria-label"?: string;
    icon?: (size: number) => React.ReactNode;
  }) => (
    <button type="button" onClick={onClick} aria-label={ariaLabel}>
      {ariaLabel}
      {icon?.(24)}
    </button>
  ),
}));

vi.mock("@/components/PlaylistCreateSection", () => ({
  __esModule: true,
  default: ({
    creating,
    onAdd,
    error,
    onCancel,
  }: {
    creating: boolean;
    onAdd: (name: string) => void;
    error?: string;
    onCancel?: () => void;
  }) => (
    <div data-testid="create-section">
      {error ? <p role="alert">{error}</p> : null}
      {creating && <button onClick={() => onAdd("New Playlist")}>submit playlist</button>}
      {creating && <button onClick={onCancel}>cancel</button>}
    </div>
  ),
}));

describe("MyPlaylists", () => {
  const createPlaylistMock = vi.fn(async () => ({}));
  const deletePlaylistMock = vi.fn(async () => ({}));

  beforeEach(() => {
    mockUseQuery.mockReset();
    mockUseMutation.mockReturnValue([createPlaylistMock, {}]);
    createPlaylistMock.mockClear();
    deletePlaylistMock.mockClear();
    mockNavigate.mockReset();
    vi.restoreAllMocks();
  });

  it("renders playlists and navigates when a row is clicked", () => {
    mockUseQuery.mockReturnValue({
      data: {
        playlists: [
          { id: "1", name: "Focus", songs: [{ cover: "cover.jpg" }] },
          { id: "2", name: "Coding", songs: [] },
        ],
      },
      loading: false,
      error: undefined,
    });

    render(<MyPlaylists />);

    fireEvent.click(screen.getByText("Focus"));
    expect(mockNavigate).toHaveBeenCalledWith("/playlist/custom/Focus");
  });

  it("shows loading and error messages", () => {
    mockUseQuery.mockReturnValueOnce({ data: undefined, loading: true, error: undefined });
    const { rerender } = render(<MyPlaylists />);
    expect(screen.getByText(/loading playlists/i)).toBeInTheDocument();

    mockUseQuery.mockReturnValueOnce({
      data: undefined,
      loading: false,
      error: { message: "boom" },
    });
    rerender(<MyPlaylists />);
    expect(screen.getByText(/failed to load playlists/i)).toBeInTheDocument();
  });

  it("allows creating a new playlist", async () => {
    mockUseQuery.mockReturnValue({
      data: { playlists: [] },
      loading: false,
      error: undefined,
    });

    render(<MyPlaylists />);

    fireEvent.click(screen.getByRole("button", { name: /create playlist/i }));
    fireEvent.click(screen.getByText("submit playlist"));

    await waitFor(() =>
      expect(createPlaylistMock).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: { input: { name: "New Playlist" } },
        }),
      ),
    );
  });

  it("surfaces GraphQL mutation errors when creating", async () => {
    createPlaylistMock.mockResolvedValueOnce({ errors: [{ message: "duplicate" }] });
    mockUseMutation.mockReturnValue([createPlaylistMock, {}]);
    mockUseQuery.mockReturnValue({ data: { playlists: [] }, loading: false, error: undefined });

    render(<MyPlaylists />);
    fireEvent.click(screen.getByRole("button", { name: /create playlist/i }));
    fireEvent.click(screen.getByText("submit playlist"));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("duplicate"));
  });

  it("handles network errors when creating", async () => {
    const apolloError = Object.assign(new Error("bad network"), {
      graphQLErrors: [],
      networkError: new Error("offline"),
    });
    createPlaylistMock.mockRejectedValueOnce(apolloError);
    mockUseMutation.mockReturnValue([createPlaylistMock, {}]);
    mockUseQuery.mockReturnValue({ data: { playlists: [] }, loading: false, error: undefined });

    render(<MyPlaylists />);
    fireEvent.click(screen.getByRole("button", { name: /create playlist/i }));
    fireEvent.click(screen.getByText("submit playlist"));

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("bad network"));
  });

  it("cancels creation and clears error", async () => {
    mockUseQuery.mockReturnValue({ data: { playlists: [] }, loading: false, error: undefined });
    render(<MyPlaylists />);

    fireEvent.click(screen.getByRole("button", { name: /create playlist/i }));
    const submitButton = await screen.findByText("submit playlist");
    fireEvent.click(submitButton);
    const cancelButton = screen.getByText("cancel");
    fireEvent.click(cancelButton);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("deletes a playlist after confirmation", async () => {
    mockUseMutation
      .mockReturnValueOnce([createPlaylistMock, {}])
      .mockReturnValueOnce([deletePlaylistMock, {}]);
    mockUseQuery.mockReturnValue({
      data: { playlists: [{ id: "1", name: "Focus", songs: [] }] },
      loading: false,
      error: undefined,
    });
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);

    render(<MyPlaylists />);
    fireEvent.click(screen.getByLabelText(/delete playlist focus/i));

    await waitFor(() =>
      expect(deletePlaylistMock).toHaveBeenCalledWith({ variables: { id: "1" } }),
    );
    confirmSpy.mockRestore();
  });

  it("alerts when delete playlist fails", async () => {
    mockUseMutation
      .mockReturnValueOnce([createPlaylistMock, {}])
      .mockReturnValueOnce([deletePlaylistMock, {}]);
    deletePlaylistMock.mockRejectedValueOnce(new Error("remove failed"));
    mockUseQuery.mockReturnValue({
      data: { playlists: [{ id: "1", name: "Focus", songs: [] }] },
      loading: false,
      error: undefined,
    });
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});

    render(<MyPlaylists />);
    fireEvent.click(screen.getByLabelText(/delete playlist focus/i));

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith("Failed to delete playlist: remove failed"),
    );
    alertSpy.mockRestore();
  });

  it("matches snapshot with playlists", () => {
    mockUseQuery.mockReturnValue({
      data: {
        playlists: [{ id: "1", name: "Focus", songs: [{ cover: "cover.jpg" }] }],
      },
      loading: false,
      error: undefined,
    });

    const { container } = render(<MyPlaylists />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
