export interface TemperatureData {
  location: string;
  country: string;
  tempC: number;
  tempF: number;
  condition?: string;
  sourceUrls?: string[];
}

export interface GlobalExtremes {
  hottest: TemperatureData;
  coldest: TemperatureData;
}

export interface CountryExtremes {
  countryName: string;
  highest: TemperatureData;
  lowest: TemperatureData;
}

export enum FetchStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
