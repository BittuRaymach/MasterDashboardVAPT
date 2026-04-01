import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  Paper,
  Button,
  Alert,
  Snackbar,
  Badge,
  Typography,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import HeaderSection from "./components/HeaderSection";
import FilterSection from "./components/FilterSection";
import ReportListTable, {
  defaultColumns,
  DEFAULT_VISIBLE_COLUMNS,
} from "./components/ReportListTable";
import ExportDialog from "./components/ExportDialog";
import AirplaneLoader from "../../Loader/AirplaneLoader"; // adjust path
import { aixApi } from "../../../app/services/api"; // adjust path

// ──────────────────────────────────────────────
// ALL FILTER OPTIONS (as provided)
// ──────────────────────────────────────────────
const flightNoOptions = [
  "IX 1012",
  "IX 1017",
  "IX 1021",
  "IX 1023",
  "IX 1024",
  "IX 1025",
  "IX 1026",
  "IX 1027",
  "IX 1028",
  "IX 1029",
  "IX 1032",
  "IX 1034",
  "IX 1035",
  "IX 1036",
  "IX 1037",
  "IX 1038",
  "IX 1040",
  "IX 1042",
  "IX 1043",
  "IX 1045",
  "IX 1046",
  "IX 1047",
  "IX 1048",
  "IX 1049",
  "IX 1050",
  "IX 1053",
  "IX 1054",
  "IX 1056",
  "IX 1057",
  "IX 1058",
  "IX 1061",
  "IX 1062",
  "IX 1063",
  "IX 1064",
  "IX 1065",
  "IX 1067",
  "IX 1068",
  "IX 1072",
  "IX 1074",
  "IX 1076",
  "IX 1079",
  "IX 1080",
  "IX 1081",
  "IX 1082",
  "IX 1083",
  "IX 1085",
  "IX 1087",
  "IX 1089",
  "IX 1090",
  "IX 1091",
  "IX 1098",
  "IX 1108",
  "IX 1109",
  "IX 1120",
  "IX 1121",
  "IX 1131",
  "IX 1134",
  "IX 1163",
  "IX 1168",
  "IX 1176",
  "IX 1178",
  "IX 1179",
  "IX 1180",
  "IX 1181",
  "IX 1182",
  "IX 1195",
  "IX 1196",
  "IX 1209",
  "IX 1214",
  "IX 1215",
  "IX 1216",
  "IX 1217",
  "IX 1218",
  "IX 1223",
  "IX 1224",
  "IX 1226",
  "IX 1228",
  "IX 1229",
  "IX 1230",
  "IX 1231",
  "IX 1232",
  "IX 1235",
  "IX 1236",
  "IX 1237",
  "IX 1238",
  "IX 1239",
  "IX 1240",
  "IX 1241",
  "IX 1242",
  "IX 1243",
  "IX 1245",
  "IX 1247",
  "IX 1248",
  "IX 1249",
  "IX 1251",
  "IX 1252",
  "IX 1254",
  "IX 1256",
  "IX 1257",
  "IX 1258",
  "IX 1259",
  "IX 1261",
  "IX 1262",
  "IX 1263",
  "IX 1264",
  "IX 1265",
  "IX 1271",
  "IX 1272",
  "IX 1274",
  "IX 1275",
  "IX 1276",
  "IX 1278",
  "IX 1280",
  "IX 1281",
  "IX 1283",
  "IX 1284",
  "IX 1287",
  "IX 1289",
  "IX 1290",
  "IX 1291",
  "IX 1339",
  "IX 1340",
  "IX 1345",
  "IX 1347",
  "IX 135",
  "IX 136",
  "IX 1461",
  "IX 1462",
  "IX 1463",
  "IX 1464",
  "IX 1507",
  "IX 1513",
  "IX 1514",
  "IX 1516",
  "IX 1517",
  "IX 1518",
  "IX 1519",
  "IX 1520",
  "IX 1521",
  "IX 1522",
  "IX 1523",
  "IX 1524",
  "IX 1530",
  "IX 1531",
  "IX 1532",
  "IX 1538",
  "IX 1539",
  "IX 1577",
  "IX 1580",
  "IX 1581",
  "IX 1582",
  "IX 1583",
  "IX 1584",
  "IX 1601",
  "IX 1602",
  "IX 1603",
  "IX 1604",
  "IX 1605",
  "IX 1617",
  "IX 1618",
  "IX 163",
  "IX 1639",
  "IX 164",
  "IX 1640",
  "IX 1671",
  "IX 1692",
  "IX 1693",
  "IX 173",
  "IX 1737",
  "IX 1738",
  "IX 174",
  "IX 1756",
  "IX 178",
  "IX 1781",
  "IX 1782",
  "IX 179",
  "IX 183",
  "IX 184",
  "IX 186",
  "IX 1871",
  "IX 1891",
  "IX 1892",
  "IX 191",
  "IX 192",
  "IX 1927",
  "IX 193",
  "IX 194",
  "IX 195",
  "IX 1953",
  "IX 1958",
  "IX 1959",
  "IX 196",
  "IX 1971",
  "IX 1980",
  "IX 2013",
  "IX 2014",
  "IX 2015",
  "IX 2018",
  "IX 2019",
  "IX 2023",
  "IX 2048",
  "IX 2049",
  "IX 2051",
  "IX 2052",
  "IX 2053",
  "IX 2064",
  "IX 2068",
  "IX 2069",
  "IX 2097",
  "IX 2098",
  "IX 2142",
  "IX 2143",
  "IX 2152",
  "IX 2153",
  "IX 2167",
  "IX 2171",
  "IX 2173",
  "IX 2176",
  "IX 2198",
  "IX 235",
  "IX 236",
  "IX 2367",
  "IX 2368",
  "IX 239",
  "IX 240",
  "IX 241",
  "IX 242",
  "IX 2430",
  "IX 2458",
  "IX 2462",
  "IX 2463",
  "IX 2501",
  "IX 2502",
  "IX 2504",
  "IX 2506",
  "IX 2507",
  "IX 251",
  "IX 252",
  "IX 2546",
  "IX 2547",
  "IX 2549",
  "IX 255",
  "IX 256",
  "IX 257",
  "IX 2606",
  "IX 2607",
  "IX 263",
  "IX 264",
  "IX 2645",
  "IX 2648",
  "IX 2649",
  "IX 2651",
  "IX 2652",
  "IX 2653",
  "IX 2658",
  "IX 2659",
  "IX 2660",
  "IX 2661",
  "IX 2662",
  "IX 2678",
  "IX 2679",
  "IX 268",
  "IX 2712",
  "IX 2717",
  "IX 2718",
  "IX 2719",
  "IX 2720",
  "IX 273",
  "IX 2739",
  "IX 274",
  "IX 2743",
  "IX 2744",
  "IX 2745",
  "IX 2746",
  "IX 2748",
  "IX 2760",
  "IX 2761",
  "IX 2780",
  "IX 2781",
  "IX 2782",
  "IX 2783",
  "IX 2784",
  "IX 2785",
  "IX 2786",
  "IX 2787",
  "IX 2793",
  "IX 2794",
  "IX 2802",
  "IX 2819",
  "IX 283",
  "IX 284",
  "IX 2841",
  "IX 2843",
  "IX 2862",
  "IX 2872",
  "IX 2873",
  "IX 2874",
  "IX 2875",
  "IX 2876",
  "IX 2879",
  "IX 2881",
  "IX 2882",
  "IX 2883",
  "IX 2884",
  "IX 2885",
  "IX 2887",
  "IX 2889",
  "IX 2891",
  "IX 2892",
  "IX 2893",
  "IX 2897",
  "IX 2907",
  "IX 2913",
  "IX 2914",
  "IX 2915",
  "IX 2918",
  "IX 2920",
  "IX 2923",
  "IX 2926",
  "IX 2927",
  "IX 2931",
  "IX 2932",
  "IX 2934",
  "IX 2935",
  "IX 2936",
  "IX 2937",
  "IX 2938",
  "IX 2941",
  "IX 2942",
  "IX 2945",
  "IX 2947",
  "IX 2951",
  "IX 2959",
  "IX 2960",
  "IX 2961",
  "IX 2963",
  "IX 2964",
  "IX 2965",
  "IX 2967",
  "IX 2969",
  "IX 2971",
  "IX 2974",
  "IX 2975",
  "IX 2980",
  "IX 2981",
  "IX 2983",
  "IX 2985",
  "IX 2986",
  "IX 2990",
  "IX 321",
  "IX 322",
  "IX 337",
  "IX 338",
  "IX 343",
  "IX 344",
  "IX 345",
  "IX 346",
  "IX 351",
  "IX 352",
  "IX 375",
  "IX 376",
  "IX 385",
  "IX 386",
  "IX 397",
  "IX 398",
  "IX 411",
  "IX 412",
  "IX 419",
  "IX 420",
  "IX 435",
  "IX 436",
  "IX 471",
  "IX 472",
  "IX 475",
  "IX 476",
  "IX 477",
  "IX 478",
  "IX 5010",
  "IX 5012",
  "IX 5013",
  "IX 529",
  "IX 530",
  "IX 5303",
  "IX 5304",
  "IX 545",
  "IX 546",
  "IX 5712",
  "IX 573",
  "IX 574",
  "IX 581",
  "IX 582",
  "IX 611",
  "IX 612",
  "IX 613",
  "IX 614",
  "IX 620",
  "IX 639",
  "IX 689",
  "IX 690",
  "IX 715",
  "IX 716",
  "IX 745",
  "IX 746",
  "IX 747",
  "IX 748",
  "IX 789",
  "IX 790",
  "IX 813",
  "IX 814",
  "IX 815",
  "IX 816",
  "IX 821",
  "IX 822",
  "IX 831",
  "IX 832",
  "IX 851",
  "IX 852",
  "IX 863",
  "IX 864",
  "IX 865",
  "IX 866",
  "IX 870",
  "IX 871",
  "IX 873",
  "IX 874",
  "IX 882",
  "IX 883",
  "IX 937",
  "IX 938",
  "IX 939",
  "IX 940",
  "IX 941",
  "IX 942",
  "IX 101",
  "IX 102",
  "IX 1227",
  "IX 124",
  "IX 137",
  "IX 138",
  "IX 187",
  "IX 197",
  "IX 1979",
  "IX 198",
  "IX 2024",
  "IX 2115",
  "IX 2663",
  "IX 2680",
  "IX 2681",
  "IX 2706",
  "IX 275",
  "IX 276",
  "IX 2837",
  "IX 2861",
  "IX 2928",
  "IX 2956",
  "IX 2973",
  "IX 324",
  "IX 3301",
  "IX 3302",
  "IX 331",
  "IX 332",
  "IX 335",
  "IX 336",
  "IX 347",
  "IX 348",
  "IX 373",
  "IX 374",
  "IX 441",
  "IX 442",
  "IX 493",
  "IX 494",
  "IX 5014",
  "IX 521",
  "IX 522",
  "IX 535",
  "IX 541",
  "IX 542",
  "IX 549",
  "IX 550",
  "IX 5531",
  "IX 5532",
  "IX 556",
  "IX 557",
  "IX 640",
  "IX 681",
  "IX 682",
  "IX 711",
  "IX 712",
  "IX 751",
  "IX 752",
  "IX 773",
  "IX 774",
  "IX 841",
  "IX 842",
  "IX 847",
  "IX 848",
  "IX 895",
  "IX 896",
  "IX 1246",
  "IX 125",
  "IX 1282",
  "IX 2906",
  "IX 5301",
  "IX 5302",
  "IX 536",
  "IX 975",
  "IX 976",
  "IX 1233",
  "IX 1237D",
  "IX 1239D",
  "IX 189",
  "IX 2839",
  "IX 845",
  "IX 846",
  "IX 1683",
  "IX 1684",
  "IX 2172",
  "IX 2953",
  "IX 306",
  "IX 323",
  "IX 619",
  "IX 540",
  "IX 554",
  "IX 558",
  "IX 586",
  "IX 587",
  "IX 2",
  "IX 2174",
  "IX 3",
  "IX 559",
  "IX 176",
  "IX 232",
  "IX 555",
  "IX 6601",
  "IX 1294",
  "IX 190",
  "IX 354",
  "IX 824",
  "IX 5886",
  "IX 2170",
  "IX 555A",
  "IX 132",
  "IX 553",
  "IX 555B",
  "IX 556A",
  "IX 1033",
  "IX 1059",
  "IX 446",
  "IX 1015",
  "IX 1016",
  "IX 1041",
  "IX 1084",
  "IX 868",
  "IX 1471",
  "IX 342",
  "IX 584",
  "IX 6001",
  // ... you can add remaining ones if any are missing
];

const tailNoOptions = [
  "VTRTB",
  "VTJPR",
  "VTBXK",
  "VTBXH",
  "VTBXX",
  "VTBWW",
  "VTBWL",
  "VTEXD",
  "VTRTD",
  "VTBWI",
  "VTBWG",
  "VTBWO",
  "VTBWA",
  "VTRTE",
  "VTBXF",
  "VTBXQ",
  "VTBWJ",
  "VTBWE",
  "VTBXM",
  "VTBXC",
  "VTBXE",
  "VTBWC",
  "VTBXD",
  "VTBXW",
  "VTBWN",
  "VTBOM",
  "VTRTF",
  "VTBXB",
  "VTBXS",
  "VTBXZ",
  "VTBXT",
  "VTBWB",
  "VTEXA",
  "VTBWD",
  "VTBXP",
  "VTBXL",
  "VTBWV",
  "VTBXA",
  "VTBWR",
  "VTBWU",
  "VTRTQ",
  "VTRTC",
  "VTATE",
  "VTJRT",
  "VTBXU",
  "VTBXV",
  "VTEXC",
  "VTBWX",
  "VTRTO",
  "VTRTP",
  "VTBWM",
  "VTRTG",
  "VTBXO",
  "VTBXJ",
  "VTBXG",
  "VTIXR",
  "VTGHB",
  "VTEXE",
  "VTATJ",
  "VTEXB",
  "VTAXM",
  "VTRTI",
  "VTATD",
  "VTBWK",
  "VTAXP",
  "VTBWH",
  "VTBWQ",
  "VTBKK",
  "VTGHK",
  "VTVTZ",
  "VTBWT",
  "VTRTH",
  "VTBWS",
  "VTBXY",
  "VTTGG",
  "VTATH",
  "VTBWF",
  "VTBXI",
  "VTAXZ",
  "VTGHI",
  "VTGHF",
  "VTTGH",
  "VTGHD",
  "VTAXI",
  "NULL",
  "VTAXX",
  "VTAYD",
  "VTAXT",
  "VTAXN",
  "VTGHA",
  "VTAXJ",
  "VTAYB",
  "VTAYC",
  "VTAXQ",
  "VTAYA",
  "VTAXR",
  "VTBWP",
  "VTBXN",
  "VTATG",
  "VTVNS",
  "VTGHE",
  "VTRNT",
  "VTATB",
  "VTGHC",
  "VTATF",
  "VTMLE",
  // ... add any missing if needed
];

const airportOptions = [
  "TRV",
  "CNN",
  "HYD",
  "CCU",
  "LKO",
  "BOM",
  "MAA",
  "IXE",
  "COK",
  "CCJ",
  "TRZ",
  "DEL",
  "BLR",
  "BBI",
];

const defaultFilterOptions = {
  Timezone: ["UTC", "IST"],
};

// Helper: First day of current month
const getFirstDayOfMonth = () => {
  const now = new Date();
  // Get the year and month
  const year = now.getFullYear();
  const month = now.getMonth();
  // Create a new date for the first day of the current month
  const firstDay = new Date(year, month, 2);
  // Format as YYYY-MM-DD
  return firstDay.toISOString().split('T')[0];
};

// Helper: Today
const getToday = () => {
  const now = new Date();
  return now.toISOString().split('T')[0];
};

const FlightSchedule = () => {
  const [data, setData] = useState([]);
const [filters, setFilters] = useState({
     FromDate: getFirstDayOfMonth(), // Fixed to use the helper function
    ToDate: getToday(), // Should be today
    Timezone: 'UTC',
    Flight: [],
    TailNo: [],
    Departure: [],
    Arrival: [],
  });

  const [sortModel, setSortModel] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info",
  });
  const [loading, setLoading] = useState(false);
  const [headerImage, setHeaderImage] = useState(null);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState(
    DEFAULT_VISIBLE_COLUMNS,
  );
  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.src = "../../assets/pdf/header.png";
    img.onload = () => setHeaderImage(img.src);
  }, []);

  const fetchData = useCallback(async (currentFilters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("ReportName", "FlightRoster"); // ← change if your API uses different name

      if (currentFilters.FromDate)
        params.append("FromDate", currentFilters.FromDate);
      if (currentFilters.ToDate) params.append("ToDate", currentFilters.ToDate);
      if (currentFilters.Flight?.length)
        params.append("FlightNumber", currentFilters.Flight.join(","));
      if (currentFilters.TailNo?.length)
        params.append("TailNumber", currentFilters.TailNo.join(","));
      if (currentFilters.Departure?.length)
        params.append("Departure", currentFilters.Departure.join(","));
      if (currentFilters.Arrival?.length)
        params.append("Arrival", currentFilters.Arrival.join(","));
      params.append("Timezone", currentFilters.Timezone || "UTC");

      const response = await aixApi.get(`/getReports?${params.toString()}`);

      if (response.data?.Report?.length > 0) {
        const transformed = response.data.Report.map((item) => ({
          Date: item.Date || "",
          "FLT No": item["Flight_No"] || item.Flight_No || "",
          "Aircraft Regn": item.Aircraft_Regn || "",
          Sector: item.Sector || "",
          "Actual Chokes OFF": item.Actual_Chokes_OFF || "",
          "TakeOff Time": item.TakeOff_Time || "",
          "Landing Time": item.Landing_Time || "",
          "Actual Chokes ON": item.Actual_Chokes_ON || "",
          "Block Time": item.Block_Time || "",
          "Flight Leg Status":
            item.Flight_Leg_Status || item.FlightLegStatus || "",
        }));

        setData(transformed);
        setDataLoaded(true);
        setSnackbar({
          open: true,
          message: `Loaded ${transformed.length} records`,
          severity: "success",
        });
      } else {
        setData([]);
        setDataLoaded(true);
      }
    } catch (err) {
      setData([]);
      setDataLoaded(true);
      setSnackbar({
        open: true,
        message: "Error loading data",
        severity: "error",
      });
      console.error("Error fetching flight schedule data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleFilterChange = useCallback(
    (field) => (value) => {
      setFilters((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const handleResetFilters = useCallback(() => {
    setFilters({
    FromDate: getFirstDayOfMonth(), // Fixed to use the helper function
    ToDate: getToday(), // Should be today
    Timezone: 'UTC',
    Flight: [],
    TailNo: [],
    Departure: [],
    Arrival: [],
  });
    setData([]);
    setDataLoaded(false);
  }, []);

  const handleApplyFilters = useCallback(
    () => fetchData(filters),
    [filters, fetchData],
  );

  const processedData = useMemo(() => {
    let result = [...data];
    if (sortModel.length) {
      const { field, sort } = sortModel[0];
      result.sort((a, b) => {
        const av = a[field] ?? "";
        const bv = b[field] ?? "";
        return sort === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      });
    }
    return result;
  }, [data, sortModel]);

  if (loading) return <AirplaneLoader message="Loading Flight Schedule..." />;

  return (
    <Box
      sx={{ height: "100vh", display: "flex", flexDirection: "column", p: 2 }}
    >
      <Paper sx={{ p: 2, mb: 2 }}>
        <HeaderSection
          headerImage={headerImage}
          hasValidFilters={() => true}
          handleSaveFilter={() => {}}
          handleResetFilters={handleResetFilters}
        />

        <FilterSection
          filters={filters}
          handleFilterChange={handleFilterChange}
          flights={flightNoOptions}
          tailNos={tailNoOptions}
          departure={airportOptions}
          arrival={airportOptions}
          timezones={defaultFilterOptions.Timezone}
          onApplyFilters={handleApplyFilters}
        />
      </Paper>

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          onClick={() => setDownloadOpen(true)}
          disabled={loading || !data.length}
          sx={{ bgcolor: "#0097A7", "&:hover": { bgcolor: "#00838F" } }}
        >
          Export
        </Button>

        <Badge badgeContent={processedData.length} color="primary">
          <Typography variant="body1">
            {processedData.length} records
          </Typography>
        </Badge>
      </Box>

      {!dataLoaded ? (
        <Box
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "#fafafa",
            borderRadius: 1,
          }}
        >
          <Typography variant="h6" color="text.secondary">
            Select filters and click Apply to load data
          </Typography>
        </Box>
      ) : data.length === 0 ? (
        <Box
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "#fafafa",
            borderRadius: 1,
          }}
        >
          <Typography variant="h6" color="text.secondary">
            No matching flights found
          </Typography>
        </Box>
      ) : (
        <Box sx={{ flex: 1, minHeight: 0 }}>
          <ReportListTable
            data={processedData}
            sortModel={sortModel}
            onSortModelChange={setSortModel}
          />
        </Box>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <ExportDialog
        open={downloadOpen}
        onClose={() => setDownloadOpen(false)}
        data={processedData}
        columns={defaultColumns}
        filters={filters}
        selectedColumns={selectedColumns}
        handleColumnToggle={(field) =>
          setSelectedColumns((prev) =>
            prev.includes(field)
              ? prev.filter((f) => f !== field)
              : [...prev, field],
          )
        }
        handleSelectAllColumns={() =>
          setSelectedColumns((prev) =>
            prev.length ===
            defaultColumns.filter((c) => c.selectableColumn).length
              ? []
              : defaultColumns
                  .filter((c) => c.selectableColumn)
                  .map((c) => c.field),
          )
        }
      />
    </Box>
  );
};

export default FlightSchedule;
