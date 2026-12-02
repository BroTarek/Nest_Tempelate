import { Role } from "../enums/role.enum";

/** The authenticated principal attached to `request.user` by JwtAuthGuard. */
export interface AuthUser {
  id: string;
  email: string;
  role: Role;
}
