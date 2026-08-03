import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as path from 'path';
import * as fs from 'fs';

let koffi: any = null;
try {
  koffi = require('koffi');
} catch (err) {
  // koffi will be available after yarn add
}

@Injectable()
export class FaceAcsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(FaceAcsService.name);
  private lib: any = null;

  // DLL function bindings
  private fnConnectTcpip: any = null;
  private fnDisconnect: any = null;
  private fnGetLastError: any = null;
  private fnSetDoorStatus: any = null;
  private fnGetDoorStatus: any = null;
  private fnSetDeviceInfo: any = null;
  private fnGetDeviceInfo: any = null;
  private fnSetDeviceTime: any = null;
  private fnEnableDevice: any = null;
  private fnStartEventCapture: any = null;
  private fnStopEventCapture: any = null;
  private fnDeleteEnrollData: any = null;

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    this.initDll();
  }

  onModuleDestroy() {
    if (this.lib && this.fnStopEventCapture) {
      try {
        this.fnStopEventCapture();
      } catch (err) {
        this.logger.error('Error stopping event capture on module destroy', err);
      }
    }
  }

  private initDll() {
    if (!koffi) {
      this.logger.warn('Koffi module not loaded yet.');
      return;
    }

    const defaultDllPath = 'd:\\Anta6 Documents\\Cái gì đó 03082026\\SDK 20250611\\bin\\SBXPCDLL64.dll';
    const dllPath = process.env.SBXPC_DLL_PATH || defaultDllPath;

    if (!fs.existsSync(dllPath)) {
      this.logger.error(`SBXPC DLL not found at path: ${dllPath}`);
      return;
    }

    try {
      this.lib = koffi.load(dllPath);
      this.logger.log(`Successfully loaded SBXPCDLL64 library from: ${dllPath}`);

      // Bind native C/C++ API functions
      this.fnConnectTcpip = this.lib.func('bool WINAPI _ConnectTcpip(int32 dwMachineNumber, str lpszIPAddress, int32 dwPortNumber, int32 dwPassWord)');
      this.fnDisconnect = this.lib.func('void WINAPI _Disconnect(int32 dwMachineNumber)');
      this.fnGetLastError = this.lib.func('bool WINAPI _GetLastError(int32 dwMachineNumber, _Out_ int32* dwErrorCode)');
      this.fnSetDoorStatus = this.lib.func('bool WINAPI _SetDoorStatus(int32 dwMachineNumber, int32 dwValue)');
      this.fnGetDoorStatus = this.lib.func('bool WINAPI _GetDoorStatus(int32 dwMachineNumber, _Out_ int32* dwValue)');
      this.fnSetDeviceInfo = this.lib.func('bool WINAPI _SetDeviceInfo(int32 dwMachineNumber, int32 dwInfo, int32 dwValue)');
      this.fnGetDeviceInfo = this.lib.func('bool WINAPI _GetDeviceInfo(int32 dwMachineNumber, int32 dwInfo, _Out_ int32* dwValue)');
      this.fnSetDeviceTime = this.lib.func('bool WINAPI _SetDeviceTime(int32 dwMachineNumber)');
      this.fnEnableDevice = this.lib.func('bool WINAPI _EnableDevice(int32 dwMachineNumber, bool bFlag)');
      this.fnStartEventCapture = this.lib.func('bool WINAPI _StartEventCapture(int32 dwCommType, int32 dwParam1, int32 dwParam2, void* cb, void* context)');
      this.fnStopEventCapture = this.lib.func('void WINAPI _StopEventCapture()');
      this.fnDeleteEnrollData = this.lib.func('bool WINAPI _DeleteEnrollData(int32 dwMachineNumber, int32 dwEnrollNumber, int32 dwEMachineNumber, int32 dwBackupNumber)');

    } catch (err) {
      this.logger.error('Failed to load SBXPC DLL functions', err);
    }
  }

  /**
   * Kết nối tới thiết bị qua Passive TCP/IP
   */
  async connectDevice(deviceNumber: number, ip: string, port = 5005, password = 0): Promise<boolean> {
    if (!this.fnConnectTcpip) {
      throw new Error('DLL not initialized');
    }
    const result = this.fnConnectTcpip(deviceNumber, ip, port, password);
    this.logger.log(`Connect device ${deviceNumber} (${ip}:${port}) result: ${result}`);
    return result;
  }

  /**
   * Ngắt kết nối thiết bị
   */
  async disconnectDevice(deviceNumber: number): Promise<void> {
    if (!this.fnDisconnect) return;
    this.fnDisconnect(deviceNumber);
    this.logger.log(`Disconnected device ${deviceNumber}`);
  }

  /**
   * Lấy mã lỗi gần nhất từ thiết bị
   */
  async getLastError(deviceNumber: number): Promise<number> {
    if (!this.fnGetLastError) return -1;
    const errorCode = [0];
    this.fnGetLastError(deviceNumber, errorCode);
    return errorCode[0];
  }

  /**
   * Điều khiển mở / đóng cửa (dwValue: 1 = Mở, 0 = Đóng)
   */
  async setDoorStatus(deviceNumber: number, status: number): Promise<boolean> {
    if (!this.fnSetDoorStatus) throw new Error('DLL not initialized');
    const result = this.fnSetDoorStatus(deviceNumber, status);
    this.logger.log(`Set door status on device ${deviceNumber} to ${status}: ${result}`);
    return result;
  }

  /**
   * Đặt chế độ hoạt động cho thiết bị (Cấu hình Always-Active / Sleep)
   * dwInfo = 18 (Auto sleep interval: 0 = Always-Active 24/7, >0 = Sleep & Auto Wakeup)
   */
  async setDeviceConfig(deviceNumber: number, infoParam: number, value: number): Promise<boolean> {
    if (!this.fnSetDeviceInfo) throw new Error('DLL not initialized');
    const result = this.fnSetDeviceInfo(deviceNumber, infoParam, value);
    this.logger.log(`Set device info ${infoParam}=${value} on device ${deviceNumber}: ${result}`);
    return result;
  }

  /**
   * Xóa dữ liệu đăng ký (QR/Face) trên thiết bị
   */
  async deleteEnrollData(deviceNumber: number, enrollNumber: number, backupNumber = 18): Promise<boolean> {
    if (!this.fnDeleteEnrollData) throw new Error('DLL not initialized');
    const result = this.fnDeleteEnrollData(deviceNumber, enrollNumber, 0, backupNumber);
    this.logger.log(`Delete enroll data user=${enrollNumber}, backup=${backupNumber} on device ${deviceNumber}: ${result}`);
    return result;
  }
}
