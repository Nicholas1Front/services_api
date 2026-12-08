import type { ApiPagination } from "@/api/api.types";
import type { UserSummary } from "@/modules/users/types/user.types";

export type NoteEntity = "users" | "services" | "tasks";

export interface Note {
  id: string;
  title: string;
  content: string;
  entityId: string;
  entityTable: NoteEntity;
  userId: string;
  user: UserSummary;
  createdAt: string;
  updatedAt: string;
}

export interface NoteFilters {
  title?: string;
  entityId?: string;
  entityTable?: NoteEntity;
  userId?: string;
  page?: number;
  limit?: number;
}

export interface NotesList {
  notes: Note[];
  pagination: ApiPagination;
}

export interface CreateNoteInput {
  title: string;
  content: string;
  entityId: string;
  entityTable: NoteEntity;
}

export interface UpdateNoteInput {
  title?: string;
  content?: string;
}

export interface DeleteNoteResult {
  id: string;
}
