import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { Observable, tap } from "rxjs";
import { PrometheusService } from "./prometheus.service";

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(private readonly prometheus: PrometheusService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== "http") return next.handle();

    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const stopTimer = this.prometheus.httpDuration.startTimer();

    const record = (status: number) => {
      // Use the route pattern (/users/:id), not the raw URL, to keep label cardinality low.
      const labels = {
        method: request.method,
        route: request.route?.path ?? "unknown",
        status: String(status),
      };
      stopTimer(labels);
      this.prometheus.httpRequests.inc(labels);
    };

    return next.handle().pipe(
      tap({
        next: () => record(http.getResponse<Response>().statusCode),
        error: (err) => record(err instanceof HttpException ? err.getStatus() : 500),
      }),
    );
  }
}
