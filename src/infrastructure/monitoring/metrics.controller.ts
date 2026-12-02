import { Controller, Get, Res, VERSION_NEUTRAL } from "@nestjs/common";
import { ApiExcludeController } from "@nestjs/swagger";
import { SkipThrottle } from "@nestjs/throttler";
import type { Response } from "express";
import { Public } from "../../core/decorators/public.decorator";
import { PrometheusService } from "./prometheus.service";

/** Prometheus scrape endpoint. Restrict at the network/ingress level in production. */
@ApiExcludeController()
@Public()
@SkipThrottle()
@Controller({ path: "metrics", version: VERSION_NEUTRAL })
export class MetricsController {
  constructor(private readonly prometheus: PrometheusService) {}

  @Get()
  async metrics(@Res() res: Response): Promise<void> {
    res.setHeader("Content-Type", this.prometheus.contentType);
    res.send(await this.prometheus.metrics());
  }
}
