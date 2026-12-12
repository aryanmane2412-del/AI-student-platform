FUNCTION z_dmee_exit_pl_mbank_split.
*"----------------------------------------------------------------------
*" Copy of DMEE_EXIT_TEMPLATE (SE37 -> copy, function group of your own)
*" Used by tree PAYM / Z10_PL_MBANK_PAIN09, node RmtInf/Ustrd (split)
*" Builds mBank split-payment remittance (spec chapter 4):
*"   /VAT/<vat 10n,2n with comma>/IDC/<NIP>/INV/<invoice>/TXT/<text>
*"----------------------------------------------------------------------
*"  IMPORTING
*"     VALUE(I_TREE_TYPE) TYPE  DMEE_TREETYPE
*"     VALUE(I_TREE_ID)   TYPE  DMEE_TREEID
*"     VALUE(I_ITEM)
*"     VALUE(I_PARAM)
*"     VALUE(I_UPARAM)
*"  EXPORTING
*"     REFERENCE(O_VALUE)
*"     REFERENCE(C_VALUE)
*"     REFERENCE(N_VALUE)
*"     REFERENCE(P_VALUE)
*"  TABLES
*"      I_TAB
*"----------------------------------------------------------------------
  DATA: ls_item   TYPE dmee_paym_if_type,
        lt_regup  TYPE STANDARD TABLE OF regup,
        ls_regup  TYPE regup,
        lv_vat    TYPE bset-fwste,
        lv_vat_i  TYPE bset-fwste,
        lv_vat_c  TYPE char16,
        lv_nip    TYPE char20,
        lv_inv    TYPE char35,
        lv_result TYPE char140.

  ls_item = i_item.

* Paid items of this payment document
  SELECT * FROM regup INTO TABLE lt_regup
    WHERE laufd = ls_item-fpayh-laufd
      AND laufi = ls_item-fpayh-laufi
      AND xvorl = space
      AND zbukr = ls_item-fpayh-zbukr
      AND lifnr = ls_item-fpayh-lifnr
      AND vblnr = ls_item-fpayh-vblnr.

* VAT amount = tax of the paid invoices (document currency)
  LOOP AT lt_regup INTO ls_regup WHERE shkzg = 'H'.   "invoices
    CLEAR lv_vat_i.
    SELECT SUM( fwste ) FROM bset INTO lv_vat_i
      WHERE bukrs = ls_regup-bukrs
        AND belnr = ls_regup-belnr
        AND gjahr = ls_regup-gjahr.
    lv_vat = lv_vat + abs( lv_vat_i ).
    IF lv_inv IS INITIAL.
      lv_inv = ls_regup-xblnr.          "first invoice reference
    ENDIF.
  ENDLOOP.
  LOOP AT lt_regup INTO ls_regup WHERE shkzg = 'S'.   "credit notes
    CLEAR lv_vat_i.
    SELECT SUM( fwste ) FROM bset INTO lv_vat_i
      WHERE bukrs = ls_regup-bukrs
        AND belnr = ls_regup-belnr
        AND gjahr = ls_regup-gjahr.
    lv_vat = lv_vat - abs( lv_vat_i ).
  ENDLOOP.

* VAT amount: no thousands separator, comma as decimal mark (e.g. 230,00)
  WRITE lv_vat TO lv_vat_c NO-GROUPING DECIMALS 2 NO-SIGN.
  CONDENSE lv_vat_c NO-GAPS.
  REPLACE ALL OCCURRENCES OF '.' IN lv_vat_c WITH ','.

* Vendor NIP: digits only (strip "PL", dashes, spaces)
  lv_nip = ls_item-fpayh-zstc1.
  REPLACE ALL OCCURRENCES OF REGEX '[^0-9]' IN lv_nip WITH ''.

  IF lv_inv IS INITIAL.
    lv_inv = ls_item-fpayh-vblnr.
  ENDIF.

  CONCATENATE '/VAT/' lv_vat_c
              '/IDC/' lv_nip
              '/INV/' lv_inv
              '/TXT/' 'BERICAP'
         INTO lv_result.

  c_value = lv_result.
  o_value = lv_result.

ENDFUNCTION.
