import { Controller, Post, Body, Get, Param, ParseIntPipe } from '@nestjs/common';
import { FaceAcsService } from './face-acs.service';

@Controller('face-acs')
export class FaceAcsController {
  constructor(private readonly faceAcsService: FaceAcsService) {}

  @Post('connect')
  async connectDevice(
    @Body() body: { deviceNumber: number; ip: string; port?: number; password?: number },
  ) {
    const success = await this.faceAcsService.connectDevice(
      body.deviceNumber,
      body.ip,
      body.port || 5005,
      body.password || 0,
    );
    return { success, deviceNumber: body.deviceNumber, ip: body.ip };
  }

  @Post('disconnect')
  async disconnectDevice(@Body() body: { deviceNumber: number }) {
    await this.faceAcsService.disconnectDevice(body.deviceNumber);
    return { success: true, deviceNumber: body.deviceNumber };
  }

  @Post('door-status')
  async setDoorStatus(@Body() body: { deviceNumber: number; status: number }) {
    const success = await this.faceAcsService.setDoorStatus(body.deviceNumber, body.status);
    return { success, deviceNumber: body.deviceNumber, status: body.status };
  }

  @Post('device-config')
  async setDeviceConfig(@Body() body: { deviceNumber: number; infoParam: number; value: number }) {
    const success = await this.faceAcsService.setDeviceConfig(
      body.deviceNumber,
      body.infoParam,
      body.value,
    );
    return { success, deviceNumber: body.deviceNumber };
  }

  @Get('last-error/:deviceNumber')
  async getLastError(@Param('deviceNumber', ParseIntPipe) deviceNumber: number) {
    const errorCode = await this.faceAcsService.getLastError(deviceNumber);
    return { deviceNumber, errorCode };
  }
}
