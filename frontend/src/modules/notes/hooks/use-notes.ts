import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { dashboardKeys } from "@/modules/dashboard/hooks/use-dashboard";
import {
  createNote,
  deleteNote,
  getNoteById,
  getNotes,
  updateNote,
} from "../api/notes.api";
import type {
  CreateNoteInput,
  NoteFilters,
  UpdateNoteInput,
} from "../types/note.types";

export const noteKeys = {
  all: ["notes"] as const,
  lists: () => [...noteKeys.all, "list"] as const,
  list: (filters: NoteFilters) => [...noteKeys.lists(), filters] as const,
  details: () => [...noteKeys.all, "detail"] as const,
  detail: (noteId: string) => [...noteKeys.details(), noteId] as const,
};

async function invalidateNoteData(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: noteKeys.all }),
    queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
  ]);
}

export function useNotes(filters: NoteFilters = {}, enabled = true) {
  return useQuery({
    queryKey: noteKeys.list(filters),
    queryFn: () => getNotes(filters),
    enabled,
  });
}

export function useNote(noteId: string) {
  return useQuery({
    queryKey: noteKeys.detail(noteId),
    queryFn: () => getNoteById(noteId),
    enabled: Boolean(noteId),
  });
}

export function useCreateNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateNoteInput) => createNote(input),
    onSuccess: () => invalidateNoteData(queryClient),
  });
}

interface UpdateNoteVariables {
  noteId: string;
  input: UpdateNoteInput;
}

export function useUpdateNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ noteId, input }: UpdateNoteVariables) =>
      updateNote(noteId, input),
    onSuccess: (note) => {
      queryClient.setQueryData(noteKeys.detail(note.id), note);
      return invalidateNoteData(queryClient);
    },
  });
}

export function useDeleteNote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (noteId: string) => deleteNote(noteId),
    onSuccess: ({ id }) => {
      queryClient.removeQueries({ queryKey: noteKeys.detail(id) });
      return invalidateNoteData(queryClient);
    },
  });
}
