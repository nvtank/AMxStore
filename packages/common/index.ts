export interface UserDto {
    id: number;
    email: string;
    name?: string;
}

export interface AuthResponse {
    accessToken: string;
    user: UserDto;
}
