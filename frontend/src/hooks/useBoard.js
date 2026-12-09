import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { applicationsApi } from "../api/applications";

const BOARD_KEY = ["applications", "board"]; // starts with "applications" → refreshed with the rest

// READ: { wishlist: [...], applied: [...], interview: [...], offer: [...], rejected: [...] }
export function useBoard() {
  return useQuery({
    queryKey: BOARD_KEY,
    queryFn: () => applicationsApi.board().then((d) => d.board),
  });
}

// MOVE a card. "Optimistic": the screen changes FIRST, the server confirms after.
// `columns` = how the board looks after the drop (computed by the page).
export function useMoveApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, index }) => applicationsApi.move(id, { status, index }),

    // 1) Before the request: stop any refetch and show the new board right away
    onMutate: async ({ columns }) => {
      await qc.cancelQueries({ queryKey: BOARD_KEY });
      const previous = qc.getQueryData(BOARD_KEY);
      qc.setQueryData(BOARD_KEY, columns);
      return { previous }; // kept in case we must undo
    },

    // 2) The server said no → put the board back as it was
    onError: (_err, _vars, context) => {
      if (context?.previous) qc.setQueryData(BOARD_KEY, context.previous);
    },

    // 3) In all cases: refresh the board AND the list (status changed)
    onSettled: () => qc.invalidateQueries({ queryKey: ["applications"] }),
  });
}