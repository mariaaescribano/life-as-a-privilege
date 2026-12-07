import React from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { DisciplinaBgLayer } from "../global/DisciplinaBgLayer";
import { glowPanel, azulBorde } from "./psicologiaGlow";
import { neuropsicologiaNom, neuropsicologiaTxt } from "../../GlobalVariables";
import { useT } from "../../i18n";

/** Lo que se ve en lugar de un resultado cuando la persona no rellenó la página que lo alimenta. */
export function SinRellenar() {
  const t = useT();
  return (
    <Box position="relative" w="100%" borderRadius="2xl" overflow="hidden" border={azulBorde} boxShadow={glowPanel}>
      <DisciplinaBgLayer nom={neuropsicologiaNom} borderRadius="2xl" />
      <Flex position="relative" zIndex={1} direction="column" align="center" textAlign="center" px={{ base: 6, md: 10 }} py={{ base: 12, md: 16 }}>
        <Text color={neuropsicologiaTxt} fontSize={{ base: "lg", md: "xl" }} fontWeight="600" lineHeight="1.6" maxW="520px">
          {t("metodo.psico.sinRellenar")}
        </Text>
      </Flex>
    </Box>
  );
}
