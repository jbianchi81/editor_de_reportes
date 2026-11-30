export interface ConfigSemanal {
    $schema?: string;

    mapeo_series: {
        [station: string]: {
            [variable: string]: number;
        };
    };

    limites_estados: {
        [seriesId: string]: {
            bajas: number;
            mb: number;
            medias: number;
            ma: number;
            altas: number;
        };
    };

    hidro: Hidro[];

    station_names: {
        [stationId: string]: string;
    };
}

export interface Hidro {
    id: string;
    nombre: string;
    series?: number[];
    series_altura?: number[];
}