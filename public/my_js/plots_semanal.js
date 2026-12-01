const variables = [
    {
        "key": "q",
        "selector": ".q-chart-and-graph",
        "yaxis_title": "Caudal (m³/s)"
    },
    {
        "key": "h",
        "selector": ".h-chart-and-graph",
        "yaxis_title": "Altura (m)"
    }
]

function createCharts() {

    document.querySelectorAll(".region-hidro-container .region-hidro").forEach( (region_hidro) => {

        const region = region_hidro.dataset.key;

        if (!region) return;

        for (const v of variables) {
            const chart_and_graph = region_hidro.querySelector(v.selector);

            if (chart_and_graph) {

                const tabla = chart_and_graph.querySelector(".tabla-hidro-semanal");

                if (tabla) {

                    const series = []
                    
                    tabla.querySelectorAll("tr.hidro-data-row").forEach((tr, index) => {
                    
                        const data = JSON.parse(tr.dataset.obs).map(r => [Date.parse(r[0]), r[2]])                     
                        
                        series.push({
                            id: `${tr.dataset.series_id}-obs`,
                            name: `${tr.dataset.estacion_nombre}-obs`,
                            data: data,
                            color: Highcharts.getOptions().colors[index],
                            marker: {
                            symbol: "diamond"
                            }
                        })
                        
                        if(tr.dataset.pronoStats) {
                            const prono_stats = JSON.parse(tr.dataset.pronoStats);
                            series.push({
                                id: `${tr.dataset.series_id}-prono`,
                                linkedTo: `${tr.dataset.series_id}-obs`,
                                name: `${tr.dataset.estacion_nombre}-prono`,
                                data: [
                                    [Date.parse(prono_stats.timestart), prono_stats.min, prono_stats.max],
                                    [Date.parse(prono_stats.timeend), prono_stats.min, prono_stats.max]
                                ],
                                showInLegend: false,
                                type: "arearange",
                                color: Highcharts.getOptions().colors[index],
                                fillOpacity: 0.2,
                                lineWidth: 0,
                                enableMouseTracking: true,
                                zIndex: 0,
                                marker: {
                                    enabled: false
                                }
                            })
                            series.push({
                                id: `${tr.dataset.series_id}-prono-mean`,
                                linkedTo: `${tr.dataset.series_id}-obs`,
                                name: `${tr.dataset.estacion_nombre}-prono-mean`,
                                type: 'line',
                                data: [
                                    [Date.parse(prono_stats.timestart), prono_stats.mean],
                                    [Date.parse(prono_stats.timeend), prono_stats.mean]
                                ],
                                color: Highcharts.getOptions().colors[index],
                                dashStyle: 'Dash',
                                zIndex: 1,
                                marker: {
                                    enabled: false
                                }
                            })
                        }
                    })

                    var today = new Date();
                    today.setHours(0, 0, 0, 0);

                    const container_id = `${v.key}-plot-hidro-${region}`

                    const chart = Highcharts.charts.find(
                        c => c && c.renderTo.id === container_id
                    );
                    if(chart) {
                        chart.destroy()
                    }

                    Highcharts.chart(container_id, {
                        chart: {
                            type: 'scatter',
                            zooming: {
                                type: 'xy'
                            }
                        },

                        title: {
                            text: ''
                        },

                        time: {
                            useUTC: false
                        },

                        xAxis: {
                            type: 'datetime',
                            title: {
                                text: 'Fecha'
                            },
                            plotLines: [{
                                value: today.getTime(),
                                color: '#333333',
                                width: 1,
                                dashStyle: 'Dash',
                                zIndex: 5,
                                label: {
                                    text: 'Hoy',
                                    rotation: 0,
                                    align: 'left',
                                    verticalAlign: 'top'
                                }
                            }]
                        },

                        yAxis: {
                            title: {
                                text: v.yaxis_title
                            }
                        },

                        tooltip: {
                            xDateFormat: '%d/%m/%Y %H:%M',
                            pointFormat: '<b>{point.y}</b>'
                        },

                        series: series,

                        plotOptions: {
                            scatter: {
                                lineWidth: 1
                            }
                        }
                    })
                }
            }
        }
    })
}

function updatePronoChartSeries() {

    document.querySelectorAll("tr.hidro-data-row td.prono-range").forEach((td) => {
        updatePronoChart(td)
    })
}

function updatePronoChart(td) {
    console.log("start update prono chart series")
    
    const tr = td.closest("tr");
    if (!tr) return;

    const series_id = tr.dataset.series_id;
    const match = td.textContent.match(/\[\s*([-\d.eE]+)\s*-\s*([-\d.eE]+)\s*\]/);
    if (!match) return;

    const minValue = parseFloat(match[1]);
    const maxValue = parseFloat(match[2]);
    const meanValue = (minValue + maxValue) / 2;

    const chart_and_graph = td.closest(".chart-and-graph")
    if (!chart_and_graph) return;

    const chart_container = chart_and_graph.querySelector(".plot-container")
    if (!chart_container) return;
    
    const chart = Highcharts.charts.find( c => c && c.renderTo.id === chart_container.id)
    if(!chart) return;

    const ts = new Date()
    ts.setHours(0,0,0,0)

    const te = new Date()
    te.setHours(0,0,0,0)
    te.setDate(te.getDate() + 7)

    const range_data = [
        [ts.getTime(), minValue, maxValue],
        [te.getTime(), minValue, maxValue]
    ]

    const mean_data = [
        [ts.getTime(), meanValue],
        [te.getTime(), meanValue]
    ]

    tr.dataset.pronoStats = JSON.stringify({
        timestart: ts.toISOString(),
        timeend: te.toISOString(),
        min: minValue,
        mean: meanValue,
        max: maxValue
    })

    console.debug("set data for series_id " + series_id)

    const series_prono_range = chart.get(`${series_id}-prono`)

    const obs_series = chart.get(`${series_id}-obs`);
    if (!obs_series) return;

    if (!series_prono_range) {

        console.debug("adding prono series range")

        chart.addSeries({
        id: `${series_id}-prono`,
        linkedTo: `${series_id}-obs`,
        data: range_data,
        showInLegend: false,
        type: "arearange",
        color: obs_series.color,
        fillOpacity: 0.2,
        lineWidth: 0,
        enableMouseTracking: true,
        zIndex: 0,
        marker: {
            enabled: false
        }
        }, false);
    } else {
        console.debug("updating prono series range")

        series_prono_range.setData(range_data)
    }

    const series_prono_mean = chart.get(`${series_id}-prono-mean`)

    if (!series_prono_mean) {

        console.debug("adding prono series mean")

        chart.addSeries({
        id: `${series_id}-prono-mean`,
        linkedTo: `${series_id}-obs`,
        type: 'line',
        data: mean_data,
        showInLegend: false,
        color: obs_series.color,
        dashStyle: 'Dash',
        zIndex: 1,
        marker: {
            enabled: false
        }
        }, false);
    } else {
        console.debug("updating prono series mean")

        series_prono_mean.setData(mean_data)
    } 
    
    chart.yAxis[0].setExtremes(null, null, false);
    chart.redraw();
}

function removePlots(html) {
 
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    doc.querySelectorAll('.plot-container').forEach( el => {
    el.innerHTML = '';
    [...el.attributes].forEach(attr => {
        if (!['id', 'class'].includes(attr.name)) {
            el.removeAttribute(attr.name);
        }
    });
    })
    
    return doc.body.innerHTML;
}
