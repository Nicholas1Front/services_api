import { api } from "@/api/axios";
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
} from "@/api/api.types";
import type {
  CreateNoteInput,
  DeleteNoteResult,
  Note,
  NoteFilters,
  NotesList,
  UpdateNoteInput,
} from "../types/note.types";

export async function getNotes(filters: NoteFilters = {}): Promise<NotesList> {
  const response = await api.get<ApiPaginatedResponse<Note>>(
    "/notes/find-notes-by-filters",
    { params: filters },
  );

  return {
    notes: response.data.data,
    pagination: response.data.pagination,
  };
}

export async function getNoteById(noteId: string): Promise<Note> {
  const response = await api.get<ApiSuccessResponse<Note>>(
    `/notes/${noteId}`,
  );

  return response.data.data;
}

export async function createNote(input: CreateNoteInput): Promise<Note> {
  const response = await api.post<ApiSuccessResponse<Note>>("/notes", input);

  return response.data.data;
}

export async function updateNote(
  noteId: string,
  input: UpdateNoteInput,
): Promise<Note> {
  const response = await api.patch<ApiSuccessResponse<Note>>(
    `/notes/${noteId}`,
    input,
  );

  return response.data.data;
}

export async function deleteNote(noteId: string): Promise<DeleteNoteResult> {
  const response = await api.delete<ApiSuccessResponse<DeleteNoteResult>>(
    `/notes/${noteId}`,
  );

  return response.data.data;
}
