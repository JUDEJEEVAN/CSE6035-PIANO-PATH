export interface User {
  id: number;
  name: string;
  created_at: number;
}

export interface CreateUserDTO {
  name: string;
}

export interface UpdateUserDTO {
  name: string;
}
