import { useState, useEffect } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  TableSortLabel,
} from '@mui/material';
import { ExportToExcel } from '../ExportComponent';
import AirplaneLoader from '../Loader/AirplaneLoader';

const FDCrewTable = ({ data, status, selectedRank = null }) => {
  const [combinedData, setCombinedData] = useState([]);
  const [allBase, setAllBase] = useState([]);
  const [uniqueRanks, setUniqueRanks] = useState([]);
  const [uniqueStatusesByRank, setUniqueStatusesByRank] = useState({});
  const [sortConfig, setSortConfig] = useState({ column: null, direction: 'asc' });
  const currentDate = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (data) {
      let filteredData = data.filter((item) => item.RankCode === 'CP' || item.RankCode === 'FO');
      if (selectedRank) {
        filteredData = filteredData.filter((item) => item.RankCode === selectedRank);
      }
      setCombinedData(filteredData);

      const bases = Array.from(
        new Set(filteredData.map((item) => item.Base).filter((base) => base)),
      ).sort();
      setAllBase(bases);

      // Group statuses by rank
      const statusesByRank = {};
      const ranks = selectedRank
        ? [selectedRank]
        : Array.from(new Set(filteredData.map((item) => item.RankCode)));
      ranks.forEach((rank) => {
        const statuses = Array.from(
          new Set(
            filteredData.filter((item) => item.RankCode === rank).map((item) => item.CrewStatus),
          ),
        ).sort();
        statusesByRank[rank] = statuses;
      });
      setUniqueRanks(ranks.sort());
      setUniqueStatusesByRank(statusesByRank);
    }
  }, [data, selectedRank]);

  const handleSort = (field) => {
    let direction = 'asc';
    if (sortConfig.column === field && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ column: field, direction });
  };

  const fixedColumns = [
    {
      field: 'RankCode',
      headerName: 'Crew Rank',
      width: 100,
      align: 'center',
      headerAlign: 'center',
    },
    {
      field: 'CrewStatus',
      headerName: 'CrewStatus',
      width: 150,
      align: 'left',
      headerAlign: 'left',
    },
  ];

  const baseColumns = allBase.map((base) => ({
    field: base,
    headerName: base,
    width: 80,
    align: 'center',
    headerAlign: 'center',
  }));

  const grandTotalColumn = {
    field: 'GrandTotal',
    headerName: 'GrandTotal',
    width: 95,
    align: 'center',
    headerAlign: 'center',
  };

  const columns = [...fixedColumns, ...baseColumns, grandTotalColumn];

  const enhanceRows = () => {
    const rows = [];
    let globalSum = 0;
    const isMultipleRanks = uniqueRanks.length > 1;

    uniqueRanks.forEach((rank) => {
      const statuses = uniqueStatusesByRank[rank] || [];
      let rankSum = 0;

      // Add rows for each status under the rank
      statuses.forEach((status) => {
        const filteredRows = combinedData.filter(
          (row) => row.CrewStatus === status && row.RankCode === rank,
        );
        const count = filteredRows.length;
        rankSum += count;
        globalSum += count;

        const updatedRow = {
          RankCode: rank,
          CrewStatus: status,
          GrandTotal: count,
        };

        allBase.forEach((base) => {
          const baseCount = filteredRows.filter((row) => row.Base === base).length;
          updatedRow[base] = baseCount.toString();
        });

        rows.push({
          ...updatedRow,
          id: `${rank}-${status}`,
          type: 'status',
        });
      });

      // Add subtotal row only when showing multiple ranks
      if (isMultipleRanks) {
        const subtotalRow = {
          id: `subtotal-${rank}`,
          RankCode: '',
          CrewStatus: `Total ${rank}`,
          GrandTotal: rankSum,
          type: 'subtotal',
        };

        allBase.forEach((base) => {
          const baseSum = statuses.reduce((sum, status) => {
            const filteredRows = combinedData.filter(
              (row) => row.CrewStatus === status && row.RankCode === rank && row.Base === base,
            );
            return sum + filteredRows.length;
          }, 0);
          subtotalRow[base] = baseSum.toString();
        });

        rows.push(subtotalRow);
      }
    });

    // Always add grand total row
    const grandTotalRow = {
      id: 'grand-total',
      RankCode: '',
      CrewStatus: isMultipleRanks ? 'Grand Total' : 'Total',
      GrandTotal: globalSum,
      type: 'grandtotal',
    };

    allBase.forEach((base) => {
      const totalSum = combinedData.filter((row) => row.Base === base).length;
      grandTotalRow[base] = totalSum.toString();
    });

    rows.push(grandTotalRow);

    // Apply sorting to the status rows
    if (sortConfig.column) {
      const directionMultiplier = sortConfig.direction === 'asc' ? 1 : -1;
      // Sort only the status rows (exclude subtotals and grand total)
      const statusRows = rows.filter((row) => row.type === 'status');
      statusRows.sort((a, b) => {
        let aVal = a[sortConfig.column];
        let bVal = b[sortConfig.column];
        let comparison = 0;
        if (sortConfig.column === 'CrewStatus' || sortConfig.column === 'RankCode') {
          aVal = aVal.toString();
          bVal = bVal.toString();
          comparison = aVal.localeCompare(bVal);
        } else {
          const aNum = parseInt(aVal, 10) || 0;
          const bNum = parseInt(bVal, 10) || 0;
          comparison = aNum - bNum;
        }
        return comparison * directionMultiplier;
      });

      const sortedRows = [];
      let statusIndex = 0;
      uniqueRanks.forEach((rank) => {
        const rankStatuses = uniqueStatusesByRank[rank] || [];
        rankStatuses.forEach(() => {
          if (statusIndex < statusRows.length) {
            sortedRows.push(statusRows[statusIndex++]);
          }
        });
        // Add subtotal row only when showing multiple ranks
        if (isMultipleRanks) {
          const subtotalRow = rows.find((row) => row.id === `subtotal-${rank}`);
          if (subtotalRow) {
            sortedRows.push(subtotalRow);
          }
        }
      });

      // Add grand total row
      const grandTotalRow = rows.find((row) => row.id === 'grand-total');
      if (grandTotalRow) {
        sortedRows.push(grandTotalRow);
      }

      return sortedRows;
    }

    return rows;
  };

  const enhancedRows = enhanceRows();

  if (status === 'loading') {
    return <AirplaneLoader message="Loading Flight Deck Crew Data..." />;
  }

  return (
    <Box sx={{ height: 'auto', width: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mb: 2 }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 'bold',
            color: '#c71b27ff',
            marginRight: 2,
            fontFamily: 'Montserrat',
          }}
        >
          Crew Count
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
            height: 3,
            background: 'linear-gradient(to right, #c71b27ff, transparent)',
            alignSelf: 'center',
            marginX: 2,
          }}
        />
        <ExportToExcel
          apiData={enhancedRows}
          columnDefs={columns}
          fileName={`StatMach_FD HeadCount Report_${currentDate}`}
        />
      </Box>
      <Box
        sx={{
          boxShadow: 8,
          maxHeight: 400,
          overflow: 'auto',
          border: '1px solid rgba(0, 0, 0, 0.12)',
        }}
      >
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.field}
                  sx={{
                    width: column.width,
                    textAlign: column.headerAlign || 'left',
                    fontWeight: 'bold',
                    fontFamily: 'Montserrat',
                    backgroundColor: '#c71b27ff',
                    color: 'white',
                    fontSize: '0.9rem',
                    padding: '4px',
                    border: '1px solid rgba(0, 0, 0, 0.12)',
                  }}
                >
                  <TableSortLabel
                    active={sortConfig.column === column.field}
                    direction={sortConfig.column === column.field ? sortConfig.direction : 'asc'}
                    onClick={() => handleSort(column.field)}
                    sx={{
                      color: 'inherit !important',
                      '&.Mui-active': {
                        color: 'inherit !important',
                      },
                      '&:hover': {
                        color: 'inherit !important',
                      },
                      '& .MuiTableSortLabel-icon': {
                        color: 'inherit !important',
                        opacity: 0.5,
                        '&.Mui-active': {
                          color: 'inherit !important',
                          opacity: 1,
                        },
                        '&:hover': {
                          color: 'inherit !important',
                          opacity: 0.8,
                        },
                      },
                    }}
                  >
                    {column.headerName}
                  </TableSortLabel>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {enhancedRows.map((row, rowIndex) => (
              <TableRow
                key={row.id}
                sx={{
                  backgroundColor:
                    row.type === 'subtotal' || row.type === 'grandtotal'
                      ? '#f0f0f0'
                      : rowIndex % 2 === 0
                      ? 'rgba(255, 224, 224, 0.8)'
                      : 'rgba(224, 255, 255, 0.8)',
                  fontWeight:
                    row.type === 'subtotal' || row.type === 'grandtotal' ? 'bold' : 'normal',
                }}
              >
                {columns.map((column) => (
                  <TableCell
                    key={`${row.id}-${column.field}`}
                    sx={{
                      textAlign: column.align || 'left',
                      fontFamily: 'Montserrat',
                      fontSize: '0.80rem',
                      padding: '2px 8px',
                      border: '1px solid rgba(0, 0, 0, 0.12)',
                      ...(row.type === 'subtotal' || row.type === 'grandtotal'
                        ? { fontWeight: 'bold' }
                        : {}),
                    }}
                  >
                    {row[column.field] || ''}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </Box>
  );
};

export default FDCrewTable;
