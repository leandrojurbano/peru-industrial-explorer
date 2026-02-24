"""
Sector-to-keyword mapping for news filtering.
Keys match the sector IDs used in the React frontend DATA array.

google_news_query: used for Google News RSS search (Spanish, Peru-focused)
rss_terms: used for filtering backup RSS feeds (Andina etc.)
gnews_query: for future GNews API upgrade (English with country=pe filter)
"""

SECTOR_KEYWORDS = {
    "agroindustry": {
        "google_news_query": "Peru agroexportaciones OR arándanos OR palta OR quinua OR agroindustria",
        "rss_terms": [
            "agroexportacion", "agroexportaciones", "agroindustria",
            "arandanos", "arándanos", "palta", "paltas", "aguacate",
            "quinua", "quinoa", "uvas de mesa", "cafe", "cacao",
            "camposol", "viru", "danper", "gandules",
            "superfoods", "superalimentos", "agro",
        ],
        "gnews_query": "Peru agriculture export OR blueberry OR avocado OR quinoa",
    },
    "mining": {
        "google_news_query": "Peru minería OR cobre OR oro OR litio OR Southern Copper OR Antamina",
        "rss_terms": [
            "mineria", "minería", "minera", "minero",
            "cobre", "oro minero", "oro metálico", "plata metálica", "zinc", "litio", "molibdeno",
            "southern copper", "antamina", "buenaventura", "cerro verde",
            "quellaveco", "tia maria", "tía maría",
            "ministerio de minas", "fundicion", "fundición", "concentrado minero",
        ],
        "gnews_query": "Peru mining copper OR gold OR silver OR lithium",
    },
    "fisheries": {
        "google_news_query": "Peru pesca OR harina de pescado OR anchoveta OR acuicultura OR pota",
        "rss_terms": [
            "pesca", "pesquera", "pesquero",
            "harina de pescado", "anchoveta", "anchovy",
            "acuicultura", "omega-3", "omega3",
            "tasa", "austral", "hayduk", "diamante",
            "pota", "calamar",
        ],
        "gnews_query": "Peru fishing OR fishmeal OR anchovy OR aquaculture",
    },
    "textiles": {
        "google_news_query": "Peru textiles OR alpaca OR algodón Pima OR confecciones OR exportación textil",
        "rss_terms": [
            "textil", "textiles", "confecciones", "confeccion",
            "alpaca", "pima", "algodon", "algodón",
            "vicuña", "vicuna",
            "creditex", "michell", "incalpaca", "textil del valle",
        ],
        "gnews_query": "Peru textiles OR alpaca OR Pima cotton OR apparel export",
    },
    "chemicals": {
        "google_news_query": "Peru químicos OR farmacéuticos OR petroquímica OR fertilizantes OR Alicorp",
        "rss_terms": [
            "quimic", "químic", "petroquimic", "petroquímic",
            "farmaceutic", "farmacéutic", "medicamento",
            "fertilizante", "urea", "amoniaco",
            "alicorp", "quimpac", "opp film",
            "plastico", "plástico", "empaque",
        ],
        "gnews_query": "Peru chemicals OR pharmaceuticals OR petrochemicals OR fertilizer",
    },
    "metalmech": {
        "google_news_query": "Peru metalmecánica OR siderúrgica OR acero OR Resemin OR Ferreycorp OR manufactura",
        "rss_terms": [
            "metalmecanica", "metalmecánica", "manufactura",
            "siderurgica", "siderúrgica", "acero",
            "resemin", "aceros arequipa", "ferreycorp", "fima",
            "caterpillar", "modasa", "bus electrico",
            "equipo minero",
        ],
        "gnews_query": "Peru manufacturing OR steel OR mining equipment",
    },
    "construction": {
        "google_news_query": "Peru construcción OR cemento OR infraestructura OR UNACEM OR Pacasmayo",
        "rss_terms": [
            "construccion", "construcción", "cemento",
            "infraestructura", "vivienda",
            "unacem", "pacasmayo", "yura", "holcim",
            "concreto", "prefabricado",
            "chancay", "metro de lima",
        ],
        "gnews_query": "Peru construction cement OR infrastructure OR building materials",
    },
    "forestry": {
        "google_news_query": "Peru forestal OR madera OR bosque amazónico OR REDD OR carbono forestal",
        "rss_terms": [
            "forestal", "madera", "maderera",
            "bosque", "amazonia", "amazonía",
            "fsc", "redd", "carbono",
            "bozovich", "maderacre", "candela",
            "castaña", "castana", "papel",
        ],
        "gnews_query": "Peru forestry OR timber OR Amazon wood OR FSC certified",
    },
    "energy": {
        "google_news_query": "Peru energía OR solar OR renovable OR GNL OR Camisea OR hidrógeno verde",
        "rss_terms": [
            "energia", "energía", "energetico", "energético",
            "solar", "eolica", "eólica", "renovable",
            "gnl", "lng", "camisea", "gas natural",
            "hidrogeno verde", "hidrógeno verde",
            "kallpa", "engie", "statkraft",
            "osinergmin", "talara", "refineria", "refinería",
        ],
        "gnews_query": "Peru energy OR solar OR LNG OR renewable OR Camisea gas",
    },
}
