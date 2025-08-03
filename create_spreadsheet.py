# Este script generará la hoja de cálculo "MZ Control v2.0.xlsx"
# Se utilizarán las librerías pandas y openpyxl.

import pandas as pd
from openpyxl import Workbook
from openpyxl.utils.dataframe import dataframe_to_rows
from openpyxl.worksheet.table import Table, TableStyleInfo
from openpyxl.utils import get_column_letter
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.formatting.rule import FormulaRule
# from openpyxl.worksheet.sparkline import Sparkline, SparklineGroup # DEBUG: Comentado temporalmente

def setup_config_sheet(wb):
    """Crea la hoja de Configuración con la tabla tbl_Config."""
    ws = wb.create_sheet("Config", 2)
    config_data = {
        'KPI': ['Liquidez Corriente', 'Prueba Ácida', 'Margen Neto', 'ROE', 'CCC', 'Endeudamiento'],
        'Definicion': ['Capacidad de cubrir deudas a corto plazo', 'Liquidez más estricta (sin inventarios)', '% de ganancia neta por cada $ de venta', 'Retorno sobre el Patrimonio', 'Días que tarda el dinero en volver a la caja', '% de los activos financiado con deuda'],
        'Limite_Rojo': [1.2, 0.8, 0.10, 0.15, 60, 0.6],
        'Limite_Verde': [1.8, 1.1, 0.15, 0.25, 45, 0.4],
        'Unidad': ['veces', 'veces', '%', '%', 'días', '%'],
        'Meta_Estrategica': [2.0, 1.2, 0.18, 0.30, 40, 0.35]
    }
    df_config = pd.DataFrame(config_data)
    for r in dataframe_to_rows(df_config, index=False, header=True):
        ws.append(r)
    tab = Table(displayName="tbl_Config", ref=f"A1:F{len(df_config)+1}")
    style = TableStyleInfo(name="TableStyleMedium9", showFirstColumn=False, showLastColumn=False, showRowStripes=True, showColumnStripes=False)
    ws.add_table(tab)
    print("Hoja 'Config' y tabla 'tbl_Config' creadas.")

def setup_database_sheet(wb):
    """Crea la hoja de Base de Datos con la tabla tbl_DatosBase y columnas calculadas para KPIs."""
    ws = wb.create_sheet("DatosBase", 3)
    db_data = {
        'Mes': ['Ene-2025', 'Feb-2025', 'Mar-2025', 'Abr-2025', 'May-2025', 'Jun-2025'], 'Año': [None]*6, 'Mes_Num': [None]*6, 'Periodo': [None]*6,
        'Ventas Neta': [220000, 240000, 255000, 270000, 285000, 300000], 'Costo Ventas': [150000, 160000, 170000, 180000, 190000, 200000],
        'Utilidad Neta': [26400, 26400, 28050, 29700, 31350, 33000], 'Inventarios': [20000, 20800, 21500, 22000, 23000, 24000],
        'Activos Corrientes': [50000, 52000, 55000, 58000, 62000, 65000], 'Pasivos Corrientes': [68000, 84000, 80000, 75000, 72000, 70000],
        'Activos Totales': [200000, 200000, 210000, 210000, 220000, 220000], 'Patrimonio': [112000, 96000, 110000, 115000, 128000, 130000],
        'KPI_Liquidez': [None]*6, 'KPI_PruebaAcida': [None]*6, 'KPI_MargenNeto': [None]*6, 'KPI_ROE': [None]*6
    }
    df_db = pd.DataFrame(db_data)
    for r in dataframe_to_rows(df_db, index=False, header=True):
        ws.append(r)
    last_col = get_column_letter(df_db.shape[1])
    tab = Table(displayName="tbl_DatosBase", ref=f"A1:{last_col}{len(df_db)+1}")
    style = TableStyleInfo(name="TableStyleMedium2", showFirstColumn=False, showLastColumn=False, showRowStripes=True, showColumnStripes=False)
    ws.add_table(tab)
    for i in range(2, len(df_db) + 2):
        ws[f'B{i}'] = f'=VALUE(RIGHT([@Mes],4))'; ws[f'C{i}'] = f'=MONTH(DATEVALUE("1-"&LEFT([@Mes],3)&"-"&RIGHT([@Mes],4)))'; ws[f'D{i}'] = f'=[@Año]&"-"&TEXT([@Mes_Num],"00")'
        ws[f'M{i}'] = f'=IFERROR([@[Activos Corrientes]]/[@[Pasivos Corrientes]], 0)'; ws[f'N{i}'] = f'=IFERROR(([@[Activos Corrientes]]-[@Inventarios])/[@[Pasivos Corrientes]], 0)'
        ws[f'O{i}'] = f'=IFERROR([@[Utilidad Neta]]/[@[Ventas Neta]], 0)'; ws[f'P{i}'] = f'=IFERROR([@KPI_MargenNeto]*([@[Ventas Neta]]/[@[Activos Totales]])*([@[Activos Totales]]/[@Patrimonio]), 0)'
    print("Hoja 'DatosBase' y tabla 'tbl_DatosBase' mejoradas con KPIs calculados.")

def setup_motor_calculos_sheet(wb):
    """Crea la hoja del motor de cálculos y define los nombres clave."""
    ws = wb.create_sheet("MotorCalculos", 1)
    ws.sheet_state = 'hidden'
    ws['A1'] = "Selector de Mes (Automático)"; ws['A1'].font = Font(bold=True)
    ws['B1'] = "=IFERROR(INDEX(tbl_DatosBase[Periodo],COUNTA(tbl_DatosBase[Periodo])),\"Sin datos\")"
    wb.defined_names["Mes_Actual"] = DefinedName(name='Mes_Actual', attr_text=f"'{ws.title}'!$B$1")
    ws['A3'] = "BLOQUE DE CÁLCULOS PRINCIPALES"; ws['A3'].font = Font(bold=True)
    kpi_map = {'Liquidez_Actual': ('B4', 'Liquidez Corriente', 'KPI_Liquidez'), 'PruebaAcida_Actual': ('B5', 'Prueba Ácida', 'KPI_PruebaAcida'), 'MargenNeto_Actual': ('B6', 'Margen Neto', 'KPI_MargenNeto'), 'ROE_Actual': ('B7', 'ROE', 'KPI_ROE')}
    for name, (cell, label, kpi_col) in kpi_map.items():
        ws[f'A{cell[1:]}'] = label; ws[cell] = f'=IFERROR(XLOOKUP(Mes_Actual, tbl_DatosBase[Periodo], tbl_DatosBase[{kpi_col}]), "N/A")'
        wb.defined_names[name] = DefinedName(name=name, attr_text=f"'{ws.title}'!${cell[0]}${cell[1:]}")
    ws['A9'] = "DATOS PARA SPARKlines (ÚLTIMOS 6 MESES)"; ws['A9'].font = Font(bold=True)
    sparkline_map = {'Liquidez': ('A10', 'KPI_Liquidez'), 'Prueba Ácida': ('A11', 'KPI_PruebaAcida'), 'Margen Neto': ('A12', 'KPI_MargenNeto'), 'ROE': ('A13', 'KPI_ROE')}
    for label, (cell, kpi_col) in sparkline_map.items():
        ws[cell] = label; ws[f'B{cell[1:]}'] = f'=TRANSPOSE(TAKE(tbl_DatosBase[{kpi_col}], -6))'
    print("Hoja 'MotorCalculos' creada y configurada.")

def setup_dashboard_sheet(wb):
    """Crea el Dashboard principal, vinculando datos y aplicando formatos."""
    ws = wb.create_sheet("Dashboard", 0)
    ws['B2'] = "MZ Control v2.0 - Dashboard Financiero"; ws['B2'].font = Font(size=24, bold=True, color="000080")
    ws['B4'] = "Periodo Analizado:"; ws['C4'] = "=Mes_Actual"; ws['C4'].font = Font(bold=True)
    headers = ["Indicador (KPI)", "Valor Actual", "Tendencia (6M)", "Definición / Acción Recomendada"]
    ws.append(headers); ws.move_range("A6:D6", rows=0, cols=1)
    header_font = Font(bold=True, color="FFFFFF"); header_fill = PatternFill(start_color="004B8B", end_color="004B8B", fill_type="solid")
    for cell in ws["B6:E6"][0]:
        cell.font = header_font; cell.fill = header_fill; cell.alignment = Alignment(horizontal='center')

    dashboard_kpis = {
        'Liquidez Corriente': {'row': 7, 'formula': '=Liquidez_Actual', 'format': '0.00'},
        'Prueba Ácida': {'row': 8, 'formula': '=PruebaAcida_Actual', 'format': '0.00'},
        'Margen Neto': {'row': 9, 'formula': '=MargenNeto_Actual', 'format': '0.00%'},
        'ROE': {'row': 10, 'formula': '=ROE_Actual', 'format': '0.00%'}
    }
    red_fill = PatternFill(start_color="FFC7CE", end_color="FFC7CE", fill_type="solid")
    yellow_fill = PatternFill(start_color="FFEB9C", end_color="FFEB9C", fill_type="solid")
    green_fill = PatternFill(start_color="C6EFCE", end_color="C6EFCE", fill_type="solid")

    for kpi, details in dashboard_kpis.items():
        row = details['row']
        ws[f'B{row}'] = kpi; ws[f'C{row}'] = details['formula']; ws[f'C{row}'].number_format = details['format']
        ws[f'E{row}'] = f'=XLOOKUP(B{row}, tbl_Config[KPI], tbl_Config[Definicion])'; ws.cell(row, 3).alignment = Alignment(horizontal='center')
        cell_ref = f"C{row}"; kpi_ref = f"B{row}"
        rule_red = FormulaRule(formula=[f'{cell_ref}<XLOOKUP(${kpi_ref},tbl_Config[KPI],tbl_Config[Limite_Rojo])'], fill=red_fill)
        rule_green = FormulaRule(formula=[f'{cell_ref}>=XLOOKUP(${kpi_ref},tbl_Config[KPI],tbl_Config[Limite_Verde])'], fill=green_fill)
        rule_yellow = FormulaRule(formula=[f'AND({cell_ref}>=XLOOKUP(${kpi_ref},tbl_Config[KPI],tbl_Config[Limite_Rojo]),{cell_ref}<XLOOKUP(${kpi_ref},tbl_Config[KPI],tbl_Config[Limite_Verde]))'], fill=yellow_fill)
        ws.conditional_formatting.add(cell_ref, rule_red); ws.conditional_formatting.add(cell_ref, rule_green); ws.conditional_formatting.add(cell_ref, rule_yellow)

        # DEBUG: Comentado temporalmente
        # sl = Sparkline(ref=details['spark_data'])
        # ws.add_sparkline(sl, f"D{row}")

    ws.column_dimensions['B'].width = 25; ws.column_dimensions['C'].width = 15; ws.column_dimensions['D'].width = 20; ws.column_dimensions['E'].width = 50
    print("Hoja 'Dashboard' creada y ensamblada (sin minigráficos).")

def main():
    wb = Workbook()
    setup_dashboard_sheet(wb); setup_motor_calculos_sheet(wb); setup_config_sheet(wb); setup_database_sheet(wb)
    if "Sheet" in wb.sheetnames:
        del wb["Sheet"]
    try:
        wb.save("MZ Control v2.0.xlsx")
        print("\n¡Éxito! Archivo 'MZ Control v2.0.xlsx' finalizado y guardado (versión sin minigráficos).")
    except Exception as e:
        print(f"Error al guardar el archivo: {e}")

if __name__ == "__main__":
    main()
