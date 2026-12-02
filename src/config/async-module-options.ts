import { ModuleMetadata } from "@nestjs/common";

/** Shared shape for every `registerAsync` in config/*. */
export interface AsyncModuleOptions<T> extends Pick<ModuleMetadata, "imports"> {
  inject?: any[];
  useFactory: (...args: any[]) => Promise<T> | T;
}
