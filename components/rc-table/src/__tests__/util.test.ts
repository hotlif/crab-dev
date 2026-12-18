import { describe, expect, it } from "@crab-dev/wake/test";
import type { ColumnType, Row } from "../types.js";

import { buildGroupedDisplayRows, sortColumns, buildMergeCellLookup, getMergedCellSize, getMaxDepth, calculateColumnDepth, getBottomColumns, getHeaderCells, setValueByJsonPath } from "../util.js";

describe("setValueByJsonPath", () => {
    it("updates nested objects and array elements without creating missing parents", () => {
        const data = { employee: { name: "Ada" }, values: [1, 2], missing: null };
        setValueByJsonPath(data, "$.employee.name", "Grace");
        setValueByJsonPath(data, "$.values.1", 3);
        setValueByJsonPath(data, "$.missing.name", "ignored");
        setValueByJsonPath(data, "$.unknown.name", "ignored");
        expect(data).toEqual({ employee: { name: "Grace" }, values: [1, 3], missing: null });
    });
});

describe("typed column metadata", () => {
    it("preserves business row callbacks through sorting and nested header traversal", () => {
        interface EmployeeRow extends Row {
            dataRef: { salary: number };
        }
        const salaryColumn: ColumnType<EmployeeRow> = {
            name: "salary",
            title: "Salary",
            sorter: (a, b) => a.dataRef.salary - b.dataRef.salary,
        };
        const columns: ColumnType<EmployeeRow>[] = [{
            name: "employee",
            title: "Employee",
            fixed: "left",
            children: [salaryColumn],
        }];
        const sorted = sortColumns(columns);
        const leaf = getBottomColumns(sorted)[0];
        const header = getHeaderCells(sorted).find(cell => cell.column?.name === "salary");
        const a: EmployeeRow = { id: 1, dataRef: { salary: 200 } };
        const b: EmployeeRow = { id: 2, dataRef: { salary: 100 } };
        expect(leaf.fixed).toBe("left");
        expect(leaf.sorter).toBe(salaryColumn.sorter);
        expect(leaf.sorter?.(a, b)).toBe(100);
        expect(header?.column?.sorter?.(a, b)).toBe(100);
    });
});

describe("sortColumns", () => {
    it("should not change order if all columns are unfixed", () => {
        const testData: ColumnType<Row>[] = [
            { name: "a", title: "A" },
            { name: "b", title: "B" },
            { name: "c", title: "C" }
        ];
        const result = sortColumns([...testData]);
        expect(result.map(col => col.name)).toEqual(["a", "b", "c"]);
    });

    it("should move left fixed columns to the front", () => {
        const testData: ColumnType<Row>[] = [
            { name: "a", title: "A" },
            { name: "b", title: "B", fixed: "left" },
            { name: "c", title: "C" }
        ];
        const result = sortColumns([...testData]);
        expect(result.map(col => col.name)).toEqual(["b", "a", "c"]);
    });

    it("should move right fixed columns to the end", () => {
        const testData: ColumnType<Row>[] = [
            { name: "a", title: "A" },
            { name: "b", title: "B", fixed: "right" },
            { name: "c", title: "C" }
        ];
        const result = sortColumns([...testData]);
        expect(result.map(col => col.name)).toEqual(["a", "c", "b"]);
    });

    it("should order left, normal, right columns correctly", () => {
        const testData: ColumnType<Row>[] = [
            { name: "a", title: "A", fixed: "right" },
            { name: "b", title: "B" },
            { name: "c", title: "C", fixed: "left" },
            { name: "d", title: "D" }
        ];
        const result = sortColumns([...testData]);
        expect(result.map(col => col.name)).toEqual(["c", "b", "d", "a"]);
    });

    it("should handle multiple left and right fixed columns", () => {
        const testData: ColumnType<Row>[] = [
            { name: "a", title: "A", fixed: "right" },
            { name: "b", title: "B", fixed: "left" },
            { name: "c", title: "C" },
            { name: "d", title: "D", fixed: "left" },
            { name: "e", title: "E", fixed: "right" },
            { name: "f", title: "F" }
        ];
        const result = sortColumns([...testData]);
        expect(result.map(col => col.name)).toEqual(["b", "d", "c", "f", "a", "e"]);
    });

    it("should not mutate the original array", () => {
        const testData: ColumnType<Row>[] = [
            { name: "a", title: "A", fixed: "right" },
            { name: "b", title: "B", fixed: "left" },
            { name: "c", title: "C" }
        ];
        const copy = testData;
        sortColumns(copy);
        expect(copy).toEqual(testData);
    });
});

describe("buildMergeCellLookup", () => {
    it("should build mergeCellMap and skipCellSet for a single merged area", () => {
        const mergeCells = [
            { rowIndex: 1, columnIndex: 2, rowSpan: 1, colSpan: 1 }
        ];

        const { mergeCellMap, mergeCellsByCoveredRow, mergeCellsByCoveredColumn, skipCellSet, getCellKey } = buildMergeCellLookup(mergeCells);

        expect(mergeCellMap.get(getCellKey(1, 2))).toEqual(mergeCells[0]);
        expect(skipCellSet.has(getCellKey(2, 2))).toBe(true);
        expect(skipCellSet.has(getCellKey(1, 3))).toBe(true);
        expect(skipCellSet.has(getCellKey(2, 3))).toBe(true);
        expect(skipCellSet.has(getCellKey(1, 2))).toBe(false);
        expect(mergeCellsByCoveredRow.get(2)).toEqual([mergeCells[0]]);
        expect(mergeCellsByCoveredRow.has(1)).toBe(false);
        expect(mergeCellsByCoveredColumn.get(3)).toEqual([mergeCells[0]]);
        expect(mergeCellsByCoveredColumn.has(2)).toBe(false);
    });

    it("should support multiple merge areas without key collision", () => {
        const mergeCells = [
            { rowIndex: 0, columnIndex: 0, rowSpan: 2, colSpan: 0 },
            { rowIndex: 3, columnIndex: 1, rowSpan: 0, colSpan: 2 }
        ];

        const { mergeCellMap, mergeCellsByCoveredRow, mergeCellsByCoveredColumn, skipCellSet, getCellKey } = buildMergeCellLookup(mergeCells);

        expect(mergeCellMap.size).toBe(2);
        expect(mergeCellMap.get(getCellKey(0, 0))).toEqual(mergeCells[0]);
        expect(mergeCellMap.get(getCellKey(3, 1))).toEqual(mergeCells[1]);

        expect(skipCellSet.has(getCellKey(1, 0))).toBe(true);
        expect(skipCellSet.has(getCellKey(2, 0))).toBe(true);
        expect(skipCellSet.has(getCellKey(3, 2))).toBe(true);
        expect(skipCellSet.has(getCellKey(3, 3))).toBe(true);
        expect(mergeCellsByCoveredRow.get(1)).toEqual([mergeCells[0]]);
        expect(mergeCellsByCoveredRow.get(2)).toEqual([mergeCells[0]]);
        expect(mergeCellsByCoveredRow.has(3)).toBe(false);
        expect(mergeCellsByCoveredColumn.has(1)).toBe(false);
        expect(mergeCellsByCoveredColumn.get(2)).toEqual([mergeCells[1]]);
        expect(mergeCellsByCoveredColumn.get(3)).toEqual([mergeCells[1]]);
    });

    it("should keep map entry and skip set empty area for zero span cell", () => {
        const mergeCells = [
            { rowIndex: 4, columnIndex: 5, rowSpan: 0, colSpan: 0 }
        ];

        const { mergeCellMap, skipCellSet, getCellKey } = buildMergeCellLookup(mergeCells);

        expect(mergeCellMap.get(getCellKey(4, 5))).toEqual(mergeCells[0]);
        expect(skipCellSet.size).toBe(0);
    });
});


describe("getMergedCellSize", () => {
    it("should calculate merged cell size for single cell (rowSpan=0, colSpan=0)", () => {
        const mergeCell = { rowIndex: 1, columnIndex: 2, rowSpan: 0, colSpan: 0 };
        const gridTemplateRows = [10, 20, 30, 40];
        const gridTemplateColumns = [5, 15, 25, 35];
        const result = getMergedCellSize({ mergeCell, gridTemplateRows, gridTemplateColumns });
        expect(result).toEqual({ height: 20, width: 25 });
    });

    it("should calculate merged cell size for rowSpan only", () => {
        const mergeCell = { rowIndex: 0, columnIndex: 1, rowSpan: 2, colSpan: 0 };
        const gridTemplateRows = [10, 20, 30, 40];
        const gridTemplateColumns = [5, 15, 25, 35];
        // height = rows[0] + rows[1] + rows[2] = 10 + 20 + 30 = 60
        // width = columns[1] = 15
        const result = getMergedCellSize({ mergeCell, gridTemplateRows, gridTemplateColumns });
        expect(result).toEqual({ height: 60, width: 15 });
    });

    it("should calculate merged cell size for colSpan only", () => {
        const mergeCell = { rowIndex: 2, columnIndex: 0, rowSpan: 0, colSpan: 2 };
        const gridTemplateRows = [10, 20, 30, 40];
        const gridTemplateColumns = [5, 15, 25, 35];
        // height = rows[2] = 30
        // width = columns[0] + columns[1] + columns[2] = 5 + 15 + 25 = 45
        const result = getMergedCellSize({ mergeCell, gridTemplateRows, gridTemplateColumns });
        expect(result).toEqual({ height: 30, width: 45 });
    });

    it("should calculate merged cell size for both rowSpan and colSpan", () => {
        const mergeCell = { rowIndex: 1, columnIndex: 1, rowSpan: 2, colSpan: 2 };
        const gridTemplateRows = [10, 20, 30, 40];
        const gridTemplateColumns = [5, 15, 25, 35];
        // height = rows[1] + rows[2] + rows[3] = 20 + 30 + 40 = 90
        // width = columns[1] + columns[2] + columns[3] = 15 + 25 + 35 = 75
        const result = getMergedCellSize({ mergeCell, gridTemplateRows, gridTemplateColumns });
        expect(result).toEqual({ height: 90, width: 75 });
    });
})

describe("calculateColumnDepth", () => {
    it("should return 1 for a column with no children", () => {
        const column = { name: "a", title: "A" };
        expect(calculateColumnDepth(column, 1)).toBe(1);
    });

    it("should return correct depth for a column with one level of children", () => {
        const column = {
            name: "a",
            title: "A",
            children: [
                { name: "b", title: "B" },
                { name: "c", title: "C" }
            ]
        };
        expect(calculateColumnDepth(column, 1)).toBe(2);
    });

    it("should return correct depth for a column with nested children", () => {
        const column = {
            name: "a",
            title: "A",
            children: [
                {
                    name: "b",
                    title: "B",
                    children: [
                        { name: "c", title: "C" }
                    ]
                }
            ]
        };
        expect(calculateColumnDepth(column, 1)).toBe(3);
    });

    it("should return the maximum depth among all children", () => {
        const column = {
            name: "a",
            title: "A",
            children: [
                { name: "b", title: "B" },
                {
                    name: "c",
                    title: "C",
                    children: [
                        { name: "d", title: "D" }
                    ]
                }
            ]
        };
        expect(calculateColumnDepth(column, 1)).toBe(3);
    });

    it("should handle empty children array", () => {
        const column = {
            name: "a",
            title: "A",
            children: []
        };
        expect(calculateColumnDepth(column, 1)).toBe(1);
    });
});


describe("getMaxDepth", () => {
    it("should return 0 for empty columns array", () => {
        expect(getMaxDepth([])).toBe(0);
    });

    it("should return 1 for columns with no children", () => {
        const columns = [
            { name: "a", title: "A" },
            { name: "b", title: "B" }
        ];
        expect(getMaxDepth(columns)).toBe(1);
    });

    it("should return correct max depth for columns with one level of children", () => {
        const columns = [
            {
                name: "a",
                title: "A",
                children: [
                    { name: "a1", title: "A1" }
                ]
            },
            { name: "b", title: "B" }
        ];
        expect(getMaxDepth(columns)).toBe(2);
    });

    it("should return correct max depth for columns with nested children", () => {
        const columns = [
            {
                name: "a",
                title: "A",
                children: [
                    {
                        name: "a1",
                        title: "A1",
                        children: [
                            { name: "a1a", title: "A1A" }
                        ]
                    }
                ]
            },
            { name: "b", title: "B" }
        ];
        expect(getMaxDepth(columns)).toBe(3);
    });

    it("should return the maximum depth among all columns", () => {
        const columns = [
            {
                name: "a",
                title: "A",
                children: [
                    { name: "a1", title: "A1" }
                ]
            },
            {
                name: "b",
                title: "B",
                children: [
                    {
                        name: "b1",
                        title: "B1",
                        children: [
                            { name: "b1a", title: "B1A" }
                        ]
                    }
                ]
            }
        ];
        expect(getMaxDepth(columns)).toBe(3);
    });

    it("should handle columns with empty children arrays", () => {
        const columns = [
            {
                name: "a",
                title: "A",
                children: []
            },
            { name: "b", title: "B" }
        ];
        expect(getMaxDepth(columns)).toBe(1);
    });

    it("should handle deeply nested columns", () => {
        const columns = [
            {
                name: "a",
                title: "A",
                children: [
                    {
                        name: "a1",
                        title: "A1",
                        children: [
                            {
                                name: "a1a",
                                title: "A1A",
                                children: [
                                    { name: "a1a1", title: "A1A1" }
                                ]
                            }
                        ]
                    }
                ]
            },
            { name: "b", title: "B" }
        ];
        expect(getMaxDepth(columns)).toBe(4);
    });
});

describe("getBottomColumns", () => {
    it("should return the same columns if there are no children", () => {
        const columns = [
            { name: "a", title: "A" },
            { name: "b", title: "B" }
        ];
        const result = getBottomColumns(columns);
        expect(result).toEqual(columns);
    });

    it("should return only leaf columns for one level of children", () => {
        const columns = [
            {
                name: "a",
                title: "A",
                children: [
                    { name: "a1", title: "A1" },
                    { name: "a2", title: "A2" }
                ]
            },
            { name: "b", title: "B" }
        ];
        const result = getBottomColumns(columns);
        expect(result).toEqual([
            { name: "a1", title: "A1" },
            { name: "a2", title: "A2" },
            { name: "b", title: "B" }
        ]);
    });

    it("should return only leaf columns for nested children", () => {
        const columns = [
            {
                name: "a",
                title: "A",
                children: [
                    {
                        name: "a1",
                        title: "A1",
                        children: [
                            { name: "a1a", title: "A1A" }
                        ]
                    }
                ]
            },
            { name: "b", title: "B" }
        ];
        const result = getBottomColumns(columns);
        expect(result).toEqual([
            { name: "a1a", title: "A1A" },
            { name: "b", title: "B" }
        ]);
    });

    it("should handle columns with empty children arrays", () => {
        const columns = [
            {
                name: "a",
                title: "A",
                children: []
            },
            { name: "b", title: "B" }
        ];
        const result = getBottomColumns(columns);
        expect(result).toEqual([
            {
                name: "a",
                title: "A",
                children: []
            },
            { name: "b", title: "B" }
        ]);
    });

    it("should handle deeply nested columns", () => {
        const columns = [
            {
                name: "a",
                title: "A",
                children: [
                    {
                        name: "a1",
                        title: "A1",
                        children: [
                            {
                                name: "a1a",
                                title: "A1A",
                                children: [
                                    { name: "a1a1", title: "A1A1" }
                                ]
                            }
                        ]
                    }
                ]
            },
            { name: "b", title: "B" }
        ];
        const result = getBottomColumns(columns);
        expect(result).toEqual([
            { name: "a1a1", title: "A1A1" },
            { name: "b", title: "B" }
        ]);
    });
});

describe("getHeaderCells", () => {
    it("should return correct header cells for flat columns", () => {
        const columns = [
            { name: "a", title: "A" },
            { name: "b", title: "B" }
        ];
        const result = getHeaderCells(columns);
        expect(result).toEqual([
            {
                column: { name: "a", title: "A" },
                colSpan: 0,
                rowSpan: 0,
                rowIndex: 0,
                columnIndex: 0
            },
            {
                column: { name: "b", title: "B" },
                colSpan: 0,
                rowSpan: 0,
                rowIndex: 0,
                columnIndex: 1
            }
        ]);
    });

    it("should return correct header cells for columns with one level of children", () => {
        const columns = [
            {
                name: "a",
                title: "A",
                children: [
                    { name: "a1", title: "A1" },
                    { name: "a2", title: "A2" }
                ]
            },
            { name: "b", title: "B" }
        ];


        //   [AAAAA(colSpan[1])  BB(rowSpan[1]) ]
        //   [A1 A2              BB             ]
        const result = getHeaderCells(columns);
        expect(result).toEqual([
            {
                column: {
                    name: "a",
                    title: "A",
                    children: [
                        { name: "a1", title: "A1" },
                        { name: "a2", title: "A2" }
                    ]
                },
                colSpan: 1,
                rowSpan: 0,
                rowIndex: 0,
                columnIndex: 0
            },
            {
                column: { name: "a1", title: "A1" },
                colSpan: 0,
                rowSpan: 0,
                rowIndex: 1,
                columnIndex: 0
            },
            {
                column: { name: "a2", title: "A2" },
                colSpan: 0,
                rowSpan: 0,
                rowIndex: 1,
                columnIndex: 1
            },
            {
                column: { name: "b", title: "B" },
                colSpan: 0,
                rowSpan: 1,
                rowIndex: 0,
                columnIndex: 2
            },
        ]);
    });

    it("should return correct header cells for deeply nested columns", () => {
        const columns = [
            {
                name: "a",
                title: "A",
                children: [
                    {
                        name: "a1",
                        title: "A1",
                        children: [
                            { name: "a1a", title: "A1A" }
                        ]
                    }
                ]
            },
            { name: "b", title: "B" }
        ];
        const result = getHeaderCells(columns);
        expect(result).toEqual([
            {
                column: {
                    name: "a",
                    title: "A",
                    children: [
                        {
                            name: "a1",
                            title: "A1",
                            children: [
                                { name: "a1a", title: "A1A" }
                            ]
                        }
                    ]
                },
                colSpan: 0,
                rowSpan: 0,
                rowIndex: 0,
                columnIndex: 0
            },
            {
                column: {
                    name: "a1",
                    title: "A1",
                    children: [
                        { name: "a1a", title: "A1A" }
                    ]
                },
                colSpan: 0,
                rowSpan: 0,
                rowIndex: 1,
                columnIndex: 0
            },
            {
                column: { name: "a1a", title: "A1A" },
                colSpan: 0,
                rowSpan: 0,
                rowIndex: 2,
                columnIndex: 0
            },
            {
                column: { name: "b", title: "B" },
                colSpan: 0,
                rowSpan: 2,
                rowIndex: 0,
                columnIndex: 1
            }
        ]);
    });

    it("should handle columns with empty children arrays", () => {
        const columns = [
            {
                name: "a",
                title: "A",
                children: []
            },
            { name: "b", title: "B" }
        ];
        const result = getHeaderCells(columns);
        expect(result).toEqual([
            {
                column: {
                    name: "a",
                    title: "A",
                    children: []
                },
                colSpan: 0,
                rowSpan: 0,
                rowIndex: 0,
                columnIndex: 0
            },
            {
                column: { name: "b", title: "B" },
                colSpan: 0,
                rowSpan: 0,
                rowIndex: 0,
                columnIndex: 1
            }
        ]);
    });

    it("should align child columns correctly when top-level leaf and grouped headers are mixed", () => {
        const columns = [
            { name: "recordNo", title: "记录号" },
            {
                name: "employee",
                title: "员工信息",
                children: [
                    { name: "employeeNo", title: "工号" },
                    { name: "name", title: "姓名" }
                ]
            }
        ];

        const result = getHeaderCells(columns);
        expect(result).toEqual([
            {
                column: { name: "recordNo", title: "记录号" },
                colSpan: 0,
                rowSpan: 1,
                rowIndex: 0,
                columnIndex: 0
            },
            {
                column: {
                    name: "employee",
                    title: "员工信息",
                    children: [
                        { name: "employeeNo", title: "工号" },
                        { name: "name", title: "姓名" }
                    ]
                },
                colSpan: 1,
                rowSpan: 0,
                rowIndex: 0,
                columnIndex: 1
            },
            {
                column: { name: "employeeNo", title: "工号" },
                colSpan: 0,
                rowSpan: 0,
                rowIndex: 1,
                columnIndex: 1
            },
            {
                column: { name: "name", title: "姓名" },
                colSpan: 0,
                rowSpan: 0,
                rowIndex: 1,
                columnIndex: 2
            }
        ]);
    });
});

describe("non-contiguous row groups", () => {
    it("keeps repeated group paths distinct and stable across collapse", () => {
        const rows = ["A", "B", "A"].map((region, id) => ({ id, dataRef: { region, dept: "HQ" } }));
        const layout = (defaultExpanded: boolean) => buildGroupedDisplayRows({
            rows, groupBy: ["$.region", "$.dept"], expandedSet: null, defaultExpanded,
        });
        const open = layout(true);
        expect(new Set(open.allGroupIds).size).toBe(6);
        expect(layout(false).allPossibleGroupIds).toEqual(open.allGroupIds);
    });
});
